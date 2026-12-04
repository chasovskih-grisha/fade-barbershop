import tokens from '@fade/design-tokens/tokens.json';
import { Table, TBody, TD, TH, THead, TR } from '@fade/ui';
import { Example, Section } from '../_components/Section';

// Клас береться з канонічної мапи theme-extend (textBodyS → text-bodyS,
// textH5 → text-h5), розмір — з tokens.json. Рядок неможливо розсинхронізувати
// з токеном: додав fontSize — з'явився рядок.
const CLASS_BY_TOKEN = {
  caption: { cls: 'text-caption', usage: 'Підписи, мета, помилки' },
  body: { cls: 'text-body', usage: 'Адмінка, щільні списки' },
  bodyLg: { cls: 'text-bodyLg', usage: 'Клієнтський текст, форми' },
  h4: { cls: 'text-h4', usage: 'Підзаголовок картки' },
  h3: { cls: 'text-h3', usage: 'Заголовок секції' },
  h2: { cls: 'text-h2', usage: 'Заголовок сторінки' },
  h1: { cls: 'text-h1', usage: 'Hero на mobile' },
  display: { cls: 'text-display', usage: 'Hero desktop' },
  textH5: { cls: 'text-h5', usage: 'Підзаголовок H5' },
  textH6: { cls: 'text-h6', usage: 'Підзаголовок H6' },
  textBodyS: { cls: 'text-bodyS', usage: 'Другорядний мікротекст' },
  textBodyXs: { cls: 'text-bodyXs', usage: 'Дрібні підписи' },
} as const;

const ROWS = Object.entries(CLASS_BY_TOKEN).map(([key, { cls, usage }]) => ({
  key,
  cls,
  usage,
  px: tokens.typography.fontSize[key as keyof typeof CLASS_BY_TOKEN].value,
}));

const isText = (key: string) => key === 'caption' || key === 'body' || key === 'bodyLg';

/** Типографіка: два сімейства і шкала, клас дорівнює ключу токена. */
export function TypographySection() {
  return (
    <Section
      id="typography"
      title="Типографіка"
      intro="Fixel Display — заголовки, ціни, hero. Fixel Text — інтерфейс і форми. Клас дорівнює ключу токена: text-bodyLg існує, text-body-lg не генерується."
    >
      <div className="grid gap-4 md:grid-cols-2">
        <Example label="Fixel Display · font-display">
          <p className="font-display text-h2 text-fg">Точність форми</p>
          <p className="mt-2 text-caption text-fg-muted">Heading / price / wordmark</p>
        </Example>
        <Example label="Fixel Text · font-text">
          <p className="font-text text-bodyLg text-fg">Запис за 10 секунд, без дзвінків.</p>
          <p className="mt-2 text-caption text-fg-muted">UI / forms / long copy</p>
        </Example>
      </div>
      <div className="mt-4 overflow-x-auto rounded-card border border-line">
        <Table className="tabular-nums">
          <THead>
            <TR>
              {['Токен', 'Розмір', 'Клас', 'Приклад', 'Застосування'].map((column) => (
                <TH key={column}>{column}</TH>
              ))}
            </TR>
          </THead>
          <TBody>
            {ROWS.map(({ key, cls, usage, px }) => (
              <TR key={key}>
                <TD className="font-medium">fontSize.{key}</TD>
                <TD>{px}px</TD>
                <TD className="text-fg-secondary">{cls}</TD>
                <TD className={`${isText(key) ? 'font-text' : 'font-display'} ${cls}`}>Fade</TD>
                <TD className="text-fg-secondary">{usage}</TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </div>
      <p className="mt-4 text-caption text-fg-muted">
        Числа — завжди tabular-nums: ціни, таблиці, календар. Мінімум для тексту — 12px (WCAG), для
        листів — 14px.
      </p>
    </Section>
  );
}
