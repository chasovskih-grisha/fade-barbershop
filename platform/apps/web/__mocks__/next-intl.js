// Jest-заглушка ESM-пакета next-intl. Сторінки рендеряться напряму в тестах,
// без кореневого layout і NextIntlClientProvider, тому useTranslations reading
// бере текст із uk-каталогу (мова за замовчуванням згідно з src/i18n.ts).
import fs from 'fs';
import path from 'path';
import rootCatalog from '../messages/uk.json';

// src/i18n.ts збирає повідомлення з кореневого каталогу + доменних файлів
// (uk/states.json тощо) — заглушка повторює цю саму форму messages.
const messagesDir = path.join(__dirname, '../messages/uk');
const uk = { ...rootCatalog };
for (const file of fs.readdirSync(messagesDir)) {
  if (!file.endsWith('.json')) continue;
  const raw = fs.readFileSync(path.join(messagesDir, file), 'utf8');
  uk[path.basename(file, '.json')] = JSON.parse(raw);
}

function lookup(namespace, key) {
  const path = namespace ? `${namespace}.${key}` : key;
  return path.split('.').reduce((value, part) => (value == null ? undefined : value[part]), uk);
}

function interpolate(template, values) {
  return template.replace(/\{(\w+)\}/g, (match, name) =>
    values && values[name] !== undefined ? String(values[name]) : match
  );
}

export function useTranslations(namespace) {
  return (key, values) => {
    const template = lookup(namespace, key);
    return typeof template === 'string' ? interpolate(template, values) : key;
  };
}

export function useLocale() {
  return 'uk';
}

export function NextIntlClientProvider({ children }) {
  return children;
}

export default { useTranslations, useLocale, NextIntlClientProvider };
