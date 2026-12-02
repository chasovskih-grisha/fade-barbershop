// T-211: подарунковий сертифікат — платіжний інструмент, не ціна і не знижка
// (ADR 0013, GFT-001…GFT-008). Тому модуль рахує залишок, строк і статус, але
// ніколи не змінює `FinalPrice`: сертифікат лише оплачує те, що вже пораховано.

/** Номінали за замовчуванням (GFT-001); адмін може змінити набір (GFT-ADM-03). */
export const DEFAULT_NOMINALS = [500, 1000, 2000];

/** Строк дії за замовчуванням — 12 місяців з продажу (GFT-005). */
export const DEFAULT_VALIDITY_MONTHS = 12;

export type GiftStatus = 'active' | 'partially_used' | 'used' | 'expired' | 'cancelled';

export interface GiftCertificate {
  /** Унікальний код, який покупець отримує одразу після оплати (GFT-WEB-02). */
  code: string;
  /** Номінал на момент продажу; залишок не може його перевищувати. */
  nominal: number;
  /** Скільки ще можна погасити (GFT-004). */
  balance: number;
  /** ISO-дата продажу. */
  purchasedAt: string;
  /** ISO-дата кінця строку дії. */
  expiresAt: string;
  /** Заповнене лише для скасованого адміном сертифіката (GFT-008). */
  cancelledAt?: string | null;
}

const MONTHS_IN_MS = 30 * 24 * 60 * 60 * 1000;

/**
 * Кінець строку дії від дати продажу.
 *
 * Місяці рахуються календарно: 31 січня + 1 місяць — це 28/29 лютого, а не
 * «31 лютого + 3 дні». Тому беремо `setMonth`, а не фіксовану кількість діб.
 */
export function expiryFrom(purchasedAt: string, months = DEFAULT_VALIDITY_MONTHS): string {
  const start = new Date(purchasedAt);
  if (Number.isNaN(start.getTime())) return purchasedAt;
  const end = new Date(start.getTime());
  end.setMonth(end.getMonth() + months);
  return end.toISOString();
}

/**
 * Статус сертифіката на момент `now`.
 *
 * Порядок важливий: скасування сильніше за строк (GFT-008), строк сильніше за
 * залишок (GFT-005 — прострочений не погашається, навіть якщо баланс > 0).
 */
export function certificateStatus(cert: GiftCertificate, now: Date = new Date()): GiftStatus {
  if (cert.cancelledAt) return 'cancelled';
  const expires = new Date(cert.expiresAt).getTime();
  if (!Number.isNaN(expires) && expires <= now.getTime()) return 'expired';
  if (cert.balance <= 0) return 'used';
  return cert.balance < cert.nominal ? 'partially_used' : 'active';
}

/** Чи можна списати сертифікат зараз (GFT-004: доки баланс > 0 і строк не вийшов). */
export function isRedeemable(cert: GiftCertificate, now: Date = new Date()): boolean {
  const status = certificateStatus(cert, now);
  return status === 'active' || status === 'partially_used';
}

/**
 * GFT-006: безкоштовний 7-й візит має пріоритет — при `FinalPrice = 0`
 * сертифікат не списується взагалі, бо списувати нічого.
 */
export function canPayWithCertificate(finalPrice: number): boolean {
  return finalPrice > 0;
}

export interface SplitPayment {
  /** Частина, яку закриває сертифікат. */
  fromCertificate: number;
  /** Решта — картка або готівка на місці (GFT-003). */
  remainingDue: number;
}

/**
 * Розподіл суми між сертифікатом і рештою (GFT-003/004).
 *
 * Сертифікат покриває не більше за свій залишок: часткове погашення зберігає
 * решту балансу, а різницю клієнт добирає іншою формою оплати.
 */
export function splitPayment(
  cert: GiftCertificate,
  finalPrice: number,
  now: Date = new Date()
): SplitPayment {
  if (!canPayWithCertificate(finalPrice) || !isRedeemable(cert, now)) {
    return { fromCertificate: 0, remainingDue: Math.max(finalPrice, 0) };
  }
  const fromCertificate = Math.min(cert.balance, finalPrice);
  return { fromCertificate, remainingDue: finalPrice - fromCertificate };
}

/** Чи номінал входить у набір, який налаштував адмін (GFT-001, GFT-ADM-03). */
export function isNominalValid(value: number, nominals: number[] = DEFAULT_NOMINALS): boolean {
  return Number.isFinite(value) && value > 0 && nominals.includes(value);
}

/**
 * Гривні без залежності від локалі середовища: тести й сервер мають давати
 * однаковий рядок, тому групуємо розряди самі, а не через `toLocaleString`.
 */
export function formatHryvnia(amount: number): string {
  const rounded = Math.round(amount);
  const grouped = String(Math.abs(rounded)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
  return `${rounded < 0 ? '−' : ''}${grouped} ₴`;
}

/** `дд.мм.рррр` з ISO-дати — формат, який читає людина, без залежності від локалі. */
export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const day = String(date.getUTCDate()).padStart(2, '0');
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  return `${day}.${month}.${date.getUTCFullYear()}`;
}
