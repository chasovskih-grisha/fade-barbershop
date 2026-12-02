// Одна умова для обох карток — майстра і локації (T-4851a, T-4820): картка
// каже лише те, що знає запис. Факт — це непорожній рядок без пробілів по
// краях; повторений факт — один факт. Порожне поле не стає ані фактом, ані
// прочерком: картка без фактів валідна.

export const cleanText = (value: string | null | undefined): string => (value ?? '').trim();

export const uniqueTexts = (values: Array<string | null | undefined>): string[] => [
  ...new Set(values.map(cleanText).filter(Boolean)),
];

/** Факти в порядку запису, без порожніх і повторених. */
export const factsFrom = (...values: Array<string | null | undefined>): string[] =>
  uniqueTexts(values);
