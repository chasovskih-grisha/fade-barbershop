'use client';

import { Button } from '@fade/ui';
import type { Location } from '@/lib/api/locations';
import { LocationCard } from './LocationCard';
import { LocationCityGroups } from './LocationCityGroups';
import { distanceKm, formatDistanceKm, sortByDistance, type Point } from './location-distance';

export function LocationFinderResults({
  visible,
  searching,
  query,
  origin,
  selectedCode,
  nearestCode = null,
  onSelect,
  onClear,
}: {
  visible: Location[];
  searching: boolean;
  query: string;
  origin: Point | null;
  selectedCode: string | null;
  nearestCode?: string | null;
  onSelect?: ((code: string) => void) | undefined;
  onClear: () => void;
}) {
  if (searching && visible.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-card border border-line bg-surface p-8 text-center">
        <p className="text-body text-fg-secondary">
          За запитом «{query.trim()}» студій не знайдено.
        </p>
        <Button type="button" variant="secondary" onClick={onClear}>
          Показати всі студії
        </Button>
      </div>
    );
  }

  if (!origin) {
    const pinned = nearestCode ? visible.find((item) => item.code === nearestCode) : undefined;
    const rest = pinned ? visible.filter((item) => item.code !== pinned.code) : visible;
    return (
      <div className="flex flex-col gap-8">
        {pinned && (
          <div className="flex flex-col gap-2" data-testid="nearest-studio">
            <p className="text-caption font-semibold uppercase text-fg-muted">Найближча студія</p>
            <LocationCard
              location={pinned}
              selected={selectedCode === pinned.code}
              onShowOnMap={onSelect}
            />
          </div>
        )}
        <LocationCityGroups locations={rest} selectedCode={selectedCode} onSelect={onSelect} />
      </div>
    );
  }

  return (
    <ul className="grid list-none grid-cols-1 gap-8 p-0 m-0">
      {sortByDistance(visible, origin).map((location) => {
        const label = formatDistanceKm(distanceKm(origin, location));
        return (
          <li key={location.code} className="flex flex-col gap-2">
            <LocationCard
              location={location}
              selected={selectedCode === location.code}
              onShowOnMap={onSelect}
            />
            {label && <p className="text-caption text-fg-muted">{label} від вас</p>}
          </li>
        );
      })}
    </ul>
  );
}
