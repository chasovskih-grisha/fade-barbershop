// Barber affinity (T-5211): пам'ять клієнта про «свого барбера».
// Домен чистий — без Nest/Prisma/HTTP. Один візит не створює вподобання:
// потрібно щонайменше два завершені візити, інакше флоу поводиться як раніше.

export interface CompletedVisit {
  barberId: string;
  serviceId: string;
  completedAt: Date;
  /** Оцінка клієнта 1..5; відсутня — візит не оцінений. */
  rating?: number | undefined;
}

export interface PreferredBarber {
  barberId: string;
  lastServiceId: string;
  completedVisits: number;
  lastCompletedAt: Date;
  /** 0..1: частка візитів до цього барбера плюс сигнал оцінки. */
  affinity: number;
}

export const MIN_VISITS_FOR_PREFERENCE = 2;

const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

interface Group {
  visits: CompletedVisit[];
  lastCompletedAt: Date;
}

function groupByBarber(visits: readonly CompletedVisit[]): Map<string, Group> {
  const groups = new Map<string, Group>();
  for (const visit of visits) {
    if (!visit.barberId) continue;
    const group = groups.get(visit.barberId);
    if (!group) {
      groups.set(visit.barberId, { visits: [visit], lastCompletedAt: visit.completedAt });
      continue;
    }
    group.visits.push(visit);
    if (visit.completedAt > group.lastCompletedAt) group.lastCompletedAt = visit.completedAt;
  }
  return groups;
}

function averageRating(visits: readonly CompletedVisit[]): number | null {
  const rated = visits.filter((v) => typeof v.rating === 'number');
  if (rated.length === 0) return null;
  const sum = rated.reduce((acc, v) => acc + (v.rating ?? 0), 0);
  return sum / rated.length;
}

function affinityOf(group: Group, total: number): number {
  const share = total === 0 ? 0 : group.visits.length / total;
  const rating = averageRating(group.visits);
  const ratingSignal = rating === null ? 0.5 : clamp01(rating / 5);
  return clamp01(share * 0.7 + ratingSignal * 0.3);
}

/** Останній барбер із достатньою історією; null — вподобання немає. */
export function preferredBarber(visits: readonly CompletedVisit[]): PreferredBarber | null {
  const groups = groupByBarber(visits);
  const total = [...groups.values()].reduce((sum, g) => sum + g.visits.length, 0);
  const eligible = [...groups.entries()].filter(
    ([, group]) => group.visits.length >= MIN_VISITS_FOR_PREFERENCE
  );
  if (eligible.length === 0) return null;

  const [barberId, group] = eligible.reduce((best, current) =>
    current[1].lastCompletedAt > best[1].lastCompletedAt ? current : best
  );
  const lastVisit = group.visits.reduce((last, v) => (v.completedAt > last.completedAt ? v : last));
  return {
    barberId,
    lastServiceId: lastVisit.serviceId,
    completedVisits: group.visits.length,
    lastCompletedAt: group.lastCompletedAt,
    affinity: affinityOf(group, total),
  };
}

/**
 * Змішує популярність барбера з історією клієнта для AI-підбору.
 * historyShare лишає частку новим барберам (exploration), не блокуючи їх.
 */
export function blendWithHistory(popularity: number, affinity: number, historyShare = 0.5): number {
  const share = clamp01(historyShare);
  return clamp01((1 - share) * clamp01(popularity) + share * clamp01(affinity));
}
