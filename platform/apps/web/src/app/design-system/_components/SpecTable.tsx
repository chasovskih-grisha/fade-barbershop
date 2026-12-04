import type { ReactNode } from 'react';
import { Table, TBody, TD, TH, THead, TR } from '@fade/ui';

/** Компактна таблиця специфікації: колонки й рядки з токенів, без локальних кольорів. */
export function SpecTable({ columns, rows }: { columns: string[]; rows: ReactNode[][] }) {
  return (
    <div className="overflow-x-auto rounded-card border border-line">
      <Table className="tabular-nums">
        <THead>
          <TR>
            {columns.map((column) => (
              <TH key={column}>{column}</TH>
            ))}
          </TR>
        </THead>
        <TBody>
          {rows.map((row, rowIndex) => (
            <TR key={rowIndex}>
              {row.map((cell, cellIndex) => (
                <TD key={cellIndex} className={cellIndex === 0 ? 'font-medium' : 'text-fg-secondary'}>
                  {cell}
                </TD>
              ))}
            </TR>
          ))}
        </TBody>
      </Table>
    </div>
  );
}
