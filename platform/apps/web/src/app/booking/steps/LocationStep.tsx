'use client';

// Крок 1 флоу запису (booking-flow.md): вибір локації. Геолокація (фаза 9+):
// активні локації сортуються за відстанню в межах 50 км, далі — фільтр по
// місту; без геолокації — звичайний список. Відмова/помилка не блокує запис.

import { Badge, Button, Card, Skeleton } from '@fade/ui';
import { useNearestLocations } from '../../hooks/useNearestLocations';
import GeoLocationBanner from '../../components/GeoLocationBanner';
import type { LocationDto } from '../types';
import { BOOKING_OPENS_SOON_TEXT } from '@/lib/booking-availability';
import LaunchState from './LaunchState';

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
      <LaunchState
        title="Запис ще не відкрито"
        body={BOOKING_OPENS_SOON_TEXT}
        primary={{ href: '/locations', label: 'Де ми відкриємось' }}
        secondary={{ href: '/services', label: 'Послуги та прайс' }}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="font-display text-h4">Оберіть локацію</h2>

      <GeoLocationBanner
        city={data?.city ?? null}
        sortedByDistance={data?.sortedByDistance ?? false}
        status={status}
        onRetry={retryGeo}
        onClear={clearGeo}
      />

      {loading && (
        <div className="flex flex-col gap-2" aria-busy="true">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
      )}

      {error && (
        <div className="flex flex-col items-start gap-2">
          <p className="text-fg-secondary">Не вдалося завантажити локації.</p>
          <Button onClick={refresh}>Спробувати ще раз</Button>
        </div>
      )}

      {!loading && !error && data && data.locations.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data.locations.map((loc) => (
            <Card
              key={loc.id}
              interactive={true}
              border="hairline"
              role="button"
              tabIndex={0}
              data-testid={`location-card-${loc.id}`}
              className="min-h-11 p-4"
              onClick={() => onSelect({ id: loc.id, name: loc.name, address: loc.address })}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelect({ id: loc.id, name: loc.name, address: loc.address });
                }
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-text text-h4 font-semibold">{loc.name}</h3>
                {loc.distanceKm !== null && (
                  <Badge tone="info">{formatDistance(loc.distanceKm)}</Badge>
                )}
              </div>
              <p className="mt-1 text-sm text-fg-secondary">{loc.address}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
