/** Формат ціни: ₴, тисячі — нерозривний пробіл (design-system.md).
 *  Рядок зібраний вручну, щоб сервер і браузер віддавали той самий текст. */

const NBSP = '\u00A0';

function grouped(amount: number): string {
  const sign = amount < 0 ? '-' : '';
  const digits = Math.abs(Math.round(amount)).toString();
  const body = digits.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  return `${sign}${body}`;
}

export function formatMoney(amount: number, locale = 'uk'): string {
  const code = locale === 'uk' ? '₴' : 'UAH';
  return `${grouped(amount)}${NBSP}${code}`;
}
