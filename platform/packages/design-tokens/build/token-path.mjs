// Читання tokens.json без винятків: частина секцій необов'язкова (typography,
// email, color.lightTheme), тож генерація й гейти не мають падати на них.

/** Токен за шляхом `a.b.c` або undefined, якщо ланки немає. */
export const readToken = (tokens, path) =>
  path.split('.').reduce((node, key) => (node == null ? undefined : node[key]), tokens);

/** Значення токена за шляхом; undefined, якщо секції/ключа немає. */
export const tokenValue = (tokens, path) => {
  const token = readToken(tokens, path);
  return token && typeof token === 'object' && 'value' in token ? token.value : undefined;
};

/** Рекурсивно розгортає секцію в [[шлях, значення, коментар], …]. */
export const leaves = (section, prefix = '') => {
  const out = [];
  for (const [key, token] of Object.entries(section ?? {})) {
    if (key === 'comment' || !token || typeof token !== 'object') continue;
    const name = prefix ? `${prefix}-${key}` : key;
    if ('value' in token) out.push([name, token.value, token.comment]);
    else out.push(...leaves(token, name));
  }
  return out;
};
