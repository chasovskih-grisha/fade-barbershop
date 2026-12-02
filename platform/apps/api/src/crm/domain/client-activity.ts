// «Остання активність» клієнта (T-4425): зведення фактів із read-моделей
// (Visit T-061, Booking scheduling, чат T-081) в один блок картки. Домен не
// знає Prisma/Nest/HTTP: на вході факти, на виході знімок блоку. Оновлення
// йде подіями в тих проєкціях — тут лише вибір найпізнішого факту кожного виду.
export type ActivityKind = 'visit' | 'booking' | 'cancellation' | 'message' | 'no_show';

/** Факт активності з read-моделі; `at` — час, за яким обирається найпізніший. */
export interface ActivityFact {
  kind: ActivityKind;
  at: Date;
  /** Канал запису (web/mobile/phone/walk-in) — лише у фактів запису. */
  source?: string | null;
  /** Причина останнього статусу (наприклад, «скасовано — зайнятий»). */
  reason?: string | null;
}

export interface ActivityEntry {
  at: Date;
  source: string | null;
  reason: string | null;
}

export interface ClientActivity {
  lastVisit: ActivityEntry | null;
  lastBooking: ActivityEntry | null;
  lastCancellation: ActivityEntry | null;
  lastMessage: ActivityEntry | null;
  lastNoShow: ActivityEntry | null;
  /** Канал найпізнішого факту запису — джерело клієнта. */
  source: string | null;
  /** Причина найпізнішого статусу — щоб оператор бачив, чому візит закрито. */
  lastStatusReason: string | null;
}

type SlotKey = 'lastVisit' | 'lastBooking' | 'lastCancellation' | 'lastMessage' | 'lastNoShow';

const SLOT: Record<ActivityKind, SlotKey> = {
  visit: 'lastVisit',
  booking: 'lastBooking',
  cancellation: 'lastCancellation',
  message: 'lastMessage',
  no_show: 'lastNoShow',
};

function entry(fact: ActivityFact): ActivityEntry {
  return { at: fact.at, source: fact.source ?? null, reason: fact.reason ?? null };
}

function latest(current: ActivityEntry | null, next: ActivityEntry): ActivityEntry {
  return !current || next.at > current.at ? next : current;
}

/** Згортає факти у блок; повтори того самого виду не дублюються — береться найпізніший. */
export function buildClientActivity(facts: ActivityFact[]): ClientActivity {
  const slots: Record<SlotKey, ActivityEntry | null> = {
    lastVisit: null,
    lastBooking: null,
    lastCancellation: null,
    lastMessage: null,
    lastNoShow: null,
  };
  let source: string | null = null;
  let sourceAt: Date | null = null;
  let lastStatusReason: string | null = null;
  let reasonAt: Date | null = null;
  for (const fact of facts) {
    const next = entry(fact);
    const slot = SLOT[fact.kind];
    slots[slot] = latest(slots[slot], next);
    if (next.source && (!sourceAt || next.at > sourceAt)) {
      source = next.source;
      sourceAt = next.at;
    }
    if (next.reason && (!reasonAt || next.at > reasonAt)) {
      lastStatusReason = next.reason;
      reasonAt = next.at;
    }
  }
  return { ...slots, source, lastStatusReason };
}
