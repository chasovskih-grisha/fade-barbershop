import { StatusPill, Table, TBody, TD, TH, THead, TR } from '@fade/ui';
import type { VisitStatus } from '@fade/ui';
import { Example, Section } from '../_components/Section';

const ROWS: { time: string; client: string; service: string; barber: string; status: VisitStatus }[] = [
  { time: '10:00', client: 'Олександр', service: 'Fade + борода', barber: 'Олег', status: 'confirmed' },
  { time: '11:30', client: 'Дмитро', service: 'Класична стрижка', barber: 'Іван', status: 'booked' },
  { time: '13:00', client: 'Максим', service: 'Королівське гоління', barber: 'Олег', status: 'completed' },
  { time: '15:00', client: 'Артем', service: 'Тримінг', barber: 'Іван', status: 'no_show' },
];

/** Таблиця розкладу і той самий список картками. */
export function TableSection() {
  return (
    <Section
      id="tables"
      title="Таблиці та списки"
      intro="Адмінка — data-dense: базовий текст 14px, компактні рядки, tabular-nums. Статус — StatusPill, не кольоровий текст. На мобільному таблиця стає списком карток."
    >
      <Example label="Table · розклад">
        <div className="overflow-x-auto">
          <Table className="tabular-nums">
            <THead>
              <TR>
                {['Час', 'Клієнт', 'Послуга', 'Майстер', 'Статус'].map((column) => (
                  <TH key={column}>{column}</TH>
                ))}
              </TR>
            </THead>
            <TBody>
              {ROWS.map((row) => (
                <TR key={row.time}>
                  <TD>{row.time}</TD>
                  <TD>{row.client}</TD>
                  <TD>{row.service}</TD>
                  <TD>{row.barber}</TD>
                  <TD><StatusPill status={row.status} /></TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </div>
      </Example>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Example label="Список · mobile-first">
          <ul className="flex flex-col">
            {ROWS.slice(0, 3).map((row) => (
              <li key={row.time} className="flex items-center justify-between gap-3 border-b border-line py-3">
                <div>
                  <p className="text-body font-medium text-fg">{row.client}</p>
                  <p className="text-caption text-fg-muted">{row.service} · {row.barber}</p>
                </div>
                <span className="rounded-pill border border-line px-3 py-1 text-caption tabular-nums text-fg">{row.time}</span>
              </li>
            ))}
          </ul>
        </Example>
        <Example label="Правила">
          <ul className="flex flex-col gap-2 text-body text-fg-secondary">
            <li>Числа й час — tabular-nums, 24-годинний формат.</li>
            <li>Заголовки — caption, fg-muted, uppercase за потреби.</li>
            <li>Hover рядка — surface-raised, не колір тексту.</li>
            <li>Порожній стан — EmptyState, не пуста таблиця.</li>
          </ul>
        </Example>
      </div>
    </Section>
  );
}
