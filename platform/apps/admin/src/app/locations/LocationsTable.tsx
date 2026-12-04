'use client';

// Таблиця локацій: фільтр статусу (активні/неактивні) + сортування по
// коду/назві/адресі. `active` у API опційний — відсутність означає активну.
import { useState } from 'react';
import Link from 'next/link';
import { Table, THead, TBody, TR, TH, TD, Badge, Button } from '@fade/ui';
import { SortableTh } from '../components/SortableTh';
import { FilterSelect } from '../components/FilterSelect';
import { useColumnSort, sortRows } from '../components/use-column-sort';

interface Location {
  id: string;
  code: string;
  name: string;
  address: string;
  active?: boolean;
}

const STATUS_OPTIONS = [
  { value: 'all', label: 'Усі' },
  { value: 'active', label: 'Активні' },
  { value: 'inactive', label: 'Неактивні' },
];

const isActive = (location: Location) => location.active !== false;

export function LocationsTable({ locations }: { locations: Location[] }) {
  const { sort, onSort } = useColumnSort({ key: 'code', dir: 'asc' });
  const [status, setStatus] = useState('all');

  const VALUE: Record<string, (location: Location) => unknown> = {
    code: (location) => location.code,
    name: (location) => location.name,
    address: (location) => location.address,
    status: (location) => (isActive(location) ? 0 : 1),
  };
  const filtered = locations.filter(
    (location) => status === 'all' || (status === 'active') === isActive(location)
  );
  const rows = sortRows(filtered, sort, (location) => VALUE[sort.key]?.(location));

  return (
    <>
      <div className="mt-4 flex items-end justify-between gap-3">
        <FilterSelect label="Статус" value={status} options={STATUS_OPTIONS} onChange={setStatus} />
        <p className="text-body text-fg-secondary">Показано: {rows.length}</p>
      </div>
      <Table className="mt-2">
        <THead>
          <TR>
            <SortableTh column="code" label="Код" sort={sort} onSort={onSort} />
            <SortableTh column="name" label="Назва" sort={sort} onSort={onSort} />
            <SortableTh column="address" label="Адреса" sort={sort} onSort={onSort} />
            <SortableTh column="status" label="Статус" sort={sort} onSort={onSort} />
            <TH></TH>
          </TR>
        </THead>
        <TBody>
          {rows.map((loc) => (
            <TR key={loc.id}>
              <TD>{loc.code}</TD>
              <TD>{loc.name}</TD>
              <TD>{loc.address}</TD>
              <TD>{!isActive(loc) && <Badge tone="neutral">Неактивна</Badge>}</TD>
              <TD>
                <div className="flex gap-2">
                  <Link href={`/locations/${loc.id}`} className="underline text-sm">
                    Редагувати
                  </Link>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      if (window.confirm('Обрати локацію?')) {
                        window.location.href = `/locations/${loc.id}`;
                      }
                    }}
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="shrink-0"
                    >
                      <path d="M8 4a4 4 0 0 0-4 4v12a4 4 0 0 0 4 4h12a4 4 0 0 0 4-4V8a4 4 0 0 0-4-4H8z" />
                      <path d="M2 8h2m0 8h4m-6-8l6 6M14 8l6 6" />
                    </svg>
                  </Button>
                </div>
              </TD>
            </TR>
          ))}
        </TBody>
      </Table>
    </>
  );
}