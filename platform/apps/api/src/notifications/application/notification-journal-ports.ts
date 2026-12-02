// Порт журналу доставки (T-2500c): application описує, що йому потрібно від
// журналу, а Prisma-реалізація живе в infrastructure. Раніше інтерфейс лежав у
// файлі адаптера, тож кожен застосунковий модуль імпортував infrastructure.
// Контракт не змінився — переїхав лише дім типу.

export interface NotificationJournalEntry {
  eventId: string;
  type: string;
  channel: string;
  recipient: string;
  subject: string;
}

export interface NotificationJournal {
  markSent(entry: NotificationJournalEntry): Promise<void>;
}
