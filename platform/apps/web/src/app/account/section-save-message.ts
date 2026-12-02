// T-4727b: кожна картка профілю каже, що саме збереглося або не збереглося —
// замість одного спільного «Збережено» на всю сторінку.
export type SaveSection = 'name' | 'preferences' | 'notifications';

const SUCCESS_TEXT: Record<SaveSection, string> = {
  name: 'Ім’я збережено',
  preferences: 'Вподобання збережено',
  notifications: 'Сповіщення збережено',
};

const FAILURE_TEXT: Record<SaveSection, string> = {
  name: 'Не вдалося зберегти ім’я',
  preferences: 'Не вдалося зберегти вподобання',
  notifications: 'Не вдалося зберегти сповіщення',
};

export function saveSuccessText(section: SaveSection): string {
  return SUCCESS_TEXT[section];
}

export function saveErrorText(section: SaveSection): string {
  return FAILURE_TEXT[section];
}
