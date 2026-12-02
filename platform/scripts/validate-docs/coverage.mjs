// Один клас помилки — «інвентар розійшовся з реальністю» — траплявся вже
// тричі: 20 `*Dto` без рядка в карті перейменувань, файли задач без рядка в
// індексі, етапи без рядка в таблиці. Тому перевірка покриття одна, а не
// copy-paste у кожному чеку.

import { fail } from './context.mjs';

/** Елементи інвентаря, яких немає в реальності (множина або масив). */
export const missingFrom = (inventory, reality) => {
  const seen = reality instanceof Set ? reality : new Set([...reality].map(String));
  return [...inventory].filter((item) => !seen.has(String(item)));
};

/** Елементи реальності, яких немає в інвентарі — те, що карта застаріла. */
export const extraIn = (inventory, reality) => {
  const seen = new Set([...inventory].map(String));
  return [...reality].filter((item) => !seen.has(String(item)));
};

/**
 * Падає на кожному елементі, який інвентар не покриває.
 * `label` — назва файлу інвентаря, `describe` — що саме сталося з елементом.
 */
export const requireCoverage = ({
  inventory,
  reality,
  label,
  describe = (item) => `${label}: «${item}» є в коді, але відсутній у переліку`,
}) => {
  const missing = missingFrom(inventory, reality);
  for (const item of missing) fail(describe(item));
  return missing;
};
