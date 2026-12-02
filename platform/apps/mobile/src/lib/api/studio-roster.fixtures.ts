// Спільні фабрики рядків довідника для spec-файлів studio-roster (T-4852b).
// Рядки будуються як справжні обʼєкти, а не `as never`: інакше розширення
// рядка (`{ ...location(...), addressParts }`) не типізується.
export const location = (id: string, name: string, active = true) => ({
  id,
  code: id.toUpperCase(),
  name,
  active,
});

export const barber = (id: string, name: string, extra: Record<string, unknown> = {}) => ({
  id,
  name,
  ...extra,
});
