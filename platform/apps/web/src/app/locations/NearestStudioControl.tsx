'use client';

import { useState } from 'react';
import { Button } from '@fade/ui';
import type { Location } from '@/lib/api/locations';
import { nearestLocation } from './location-distance';

// T-4827: геолокація питається лише на натискання «Найближча», не на першому
// рендері. Відмова чи помилка лишають порядок по містах і кажуть про це.

const UNCHANGED = 'Порядок студій не змінено — геолокація недоступна.';

export function NearestStudioControl({
  locations,
  onNearest,
}: {
  locations: Location[];
  onNearest: (code: string | null) => void;
}) {
  const [nearestCode, setNearestCode] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const clear = () => {
    setNearestCode(null);
    setNote(null);
    onNearest(null);
  };

  const pinNearest = () => {
    if (nearestCode) return clear();
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setNote(UNCHANGED);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nearest = nearestLocation(locations, {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        if (!nearest) {
          setNote(UNCHANGED);
          return;
        }
        setNearestCode(nearest.code);
        setNote(null);
        onNearest(nearest.code);
      },
      () => setNote(UNCHANGED)
    );
  };

  const nearestName = locations.find((location) => location.code === nearestCode)?.name;

  return (
    <div className="flex flex-col gap-2 sm:max-w-md">
      <Button
        type="button"
        variant="secondary"
        aria-pressed={nearestCode !== null}
        onClick={pinNearest}
      >
        {nearestCode ? 'Показати всі студії' : 'Найближча'}
      </Button>
      <p className="text-caption text-fg-muted" role="status" aria-live="polite">
        {note ?? (nearestName ? `Найближча студія: ${nearestName}` : '')}
      </p>
    </div>
  );
}
