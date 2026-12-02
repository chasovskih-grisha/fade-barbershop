'use client';

import { useState } from 'react';
import { Button, TextField } from '@fade/ui';
import type { Location } from '@/lib/api/locations';
import type { Point } from './location-distance';
import { LocationFinderResults } from './LocationFinderResults';

// T-4828a: пошук по вже завантажених картках `/locations`. Список короткий,
// тому фільтр на клієнті: без нового запиту й без стану в URL.

function matches(location: Location, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return (
    location.name.toLowerCase().includes(needle) || location.address.toLowerCase().includes(needle)
  );
}

export function LocationFinder({
  locations,
  selectedCode = null,
  nearestCode = null,
  onSelect,
}: {
  locations: Location[];
  selectedCode?: string | null;
  nearestCode?: string | null;
  onSelect?: ((code: string) => void) | undefined;
}) {
  const [query, setQuery] = useState('');
  // T-4822a: «Біля мене» — це порядок із координат запису й дозволу браузера,
  // а не обіцянка «поруч». Без дозволу лишається звичайний список по містах.
  const [origin, setOrigin] = useState<Point | null>(null);
  const [geoMessage, setGeoMessage] = useState<string | null>(null);
  const searching = query.trim().length > 0;
  const visible = locations.filter((location) => matches(location, query));

  const locate = () => {
    if (origin) {
      setOrigin(null);
      setGeoMessage(null);
      return;
    }
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoMessage('Браузер не дає координат. Скористайтеся пошуком за назвою.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setOrigin({ lat: position.coords.latitude, lng: position.coords.longitude });
        setGeoMessage(null);
      },
      () => setGeoMessage('Доступ до геолокації закрито. Скористайтеся пошуком за назвою.')
    );
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex w-full flex-col gap-2 sm:max-w-md">
        <TextField
          label="Знайти студію"
          type="search"
          value={query}
          placeholder="Назва або вулиця"
          onChange={(event) => setQuery(event.target.value)}
        />
        <p className="text-caption text-fg-muted" role="status" aria-live="polite">
          {searching
            ? `Знайдено студій: ${visible.length}`
            : `Студій у мережі: ${locations.length}`}
          {origin ? ' · відсортовано за відстанню' : ''}
        </p>
        <Button type="button" variant="secondary" aria-pressed={origin !== null} onClick={locate}>
          {origin ? 'Показати за містами' : 'Біля мене'}
        </Button>
        {geoMessage && (
          <p className="text-caption text-fg-muted" role="status" aria-live="polite">
            {geoMessage}
          </p>
        )}
      </div>

      <LocationFinderResults
        visible={visible}
        searching={searching}
        query={query}
        origin={origin}
        selectedCode={selectedCode}
        nearestCode={nearestCode}
        onSelect={onSelect}
        onClear={() => setQuery('')}
      />
    </div>
  );
}
