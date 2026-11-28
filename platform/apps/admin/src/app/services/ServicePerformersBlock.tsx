'use client';

// Блок «Хто виконує» (T-4526a): читання матриці T-4521 за локаціями.
// Порожній набір = «усі барбери локації» (дефолт матриці), перехід — на T-4527.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Skeleton } from '@fade/ui';
import type { ServiceLocation } from './service-types';
import { loadBarberNames, loadPerformers, type ServicePerformers } from './service-performers-api';

export function ServicePerformersBlock({
  serviceId,
  locations,
}: {
  serviceId: string;
  locations: ServiceLocation[];
}) {
  const [rows, setRows] = useState<ServicePerformers[] | null>(null);
  const [names, setNames] = useState<Record<string, string>>({});
  const locationKey = locations.map((location) => location.id).join(',');

  useEffect(() => {
    let alive = true;
    const ids = locationKey ? locationKey.split(',') : [];
    void Promise.all([loadPerformers(serviceId, ids), loadBarberNames()]).then(([list, staff]) => {
      if (!alive) return;
      setRows(list);
      setNames(staff);
    });
    return () => {
      alive = false;
    };
  }, [serviceId, locationKey]);

  if (rows === null) return <Skeleton variant="rect" className="h-16" />;

  return (
    <ul className="flex flex-col gap-2 text-body">
      {locations.map((location) => {
        const row = rows.find((item) => item.locationId === location.id);
        return (
          <li key={location.id} className="flex flex-wrap items-baseline gap-2">
            <span className="text-fg-secondary">{location.name}:</span>
            {row?.barberIds === null || row === undefined ? (
              <span>усі барбери</span>
            ) : (
              row.barberIds.map((barberId) => (
                <Link
                  key={barberId}
                  href={`/barbers?barber=${encodeURIComponent(barberId)}`}
                  className="text-accent-blue underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
                >
                  {names[barberId] ?? 'Барбер'}
                </Link>
              ))
            )}
          </li>
        );
      })}
    </ul>
  );
}
