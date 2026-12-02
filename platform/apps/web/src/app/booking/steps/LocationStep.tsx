'use client';

// Крок 1 флоу запису (booking-flow.md): вибір локації. Геолокація (фаза 9+):
// активні локації сортуються за відстанню в межах 50 км, далі — фільтр по
// місту; без геолокації — звичайний список. Відмова/помилка не блокує запис.

import { Badge, Button, Card, Skeleton } from '@fade/ui';
import Link from 'next/link';
import { useNearestLocations } from '../../hooks/useNearestLocations';
import GeoLocationBanner from '../../components/GeoLocationBanner';
import type { LocationDto } from '../types';
import { BOOKING_OPENS_SOON_TEXT } from '@/lib/booking-availability';
import { useState } from 'react';

interface Props {
  onSelect: (loc: LocationDto) => void;
}

function formatDistance(km: number): string {
  if (km < 1) return 'менше 1 км';
  return `${Math.round(km)} км`;
}

// eslint-disable-next-line complexity
export default function LocationStep({ onSelect }: Props) {
  const { data, loading, error, status, retryGeo, clearGeo, refresh } = useNearestLocations();

  // T-4614e: підтверджено нуль активних локацій — не відкриваємо крок вибору,
  // а пояснюємо, що запис стартує разом із першою студією.
  if (!loading && !error && data && data.locations.length === 0) {
    return (
      <section className="fade-card-premium p-8 md:p-10 max-w-md mx-auto text-center">
        <div className="mb-6">
          <Badge
            className="text-caption font-bold uppercase tracking-wider text-accent-primary"
          >
            Готуємось до відкриття
          </Badge>
        </div>
        <h2 className="font-display text-[2rem] font-bold text-text-primary mb-3">
          Запис ще не відкрито
        </h2>
        <p className="text-body text-text-secondary mb-4">
          {BOOKING_OPENS_SOON_TEXT}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/locations"
            className="btn-primary">
            Де ми відкриємось
          </Link>
          <Link
            href="/services"
            className="btn-outline">
            Послуги та прайс
          </Link>
        </div>
      </section>
    );
  }

  const [showHint, setShowHint] = useState(false);

  return (
    <div className="pace-4">
      <h2 className="font-display text-h4 mb-4">Оберіть локацію</h2>

      <GeoLocationBanner
        city={data?.city ?? null}
        sortedByDistance={data?.sortedByDistance ?? false}
        status={status}
        onRetry={retryGeo}
        onClear={clearGeo}
      />

      {loading && (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
      )}

      {error && (
        <div className="fade-card-premium p-6 rounded-xl text-center">
          <p className="text-text-secondary">Не вдалося завантажити локації.</p>
          <Button variant="primary" onClick={refresh}>Спробувати ще раз</Button>
        </div>
      )}

      {!loading && !error && data && data.locations.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data.locations.map((loc) => (
            <Card
              key={loc.id}
              interactive={true}
              role="button"
              tabIndex={0}
              data-testid={`location-card-${loc.id}`}
              className="fade-card premium-card hover-scale hover-glow"
              onClick={() => onSelect({ id: loc.id, name: loc.name, address: loc.address })}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelect({ id: loc.id, name: loc.name, address: loc.address });
                }
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-text text-h4 font-semibold text-text-primary">
                  {loc.name}
                </h3>
                {loc.distanceKm !== null && (
                  <Badge
                    tone="info"
                    className="text-caption font-medium"
                  >
                    {formatDistance(loc.distanceKm)}
                  </Badge>
                )}
                <span className="text-caption text-text-muted">
                  {loc.workHours ?? 'Години не вказані'}
                </span>
              </div>
              <p className="mt-2 text-sm text-text-secondary">{loc.address}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}