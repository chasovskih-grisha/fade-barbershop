'use client';

// Сітка вільних вікон (booking-flow.md екран 3): слоти всіх 14 днів одним
// станом, щоб показати зайнятість «з першого погляду». Тихе оновлення на
// повернення у вкладку й раз на хвилину — вільні вікна не старішають на очах.
import { useCallback, useEffect, useRef, useState } from 'react';
import { listSlots } from './bookingApi';
import type { AvailableSlotDto, LocationDto, ServiceDto } from './types';
import type { DayOption } from './dateStrip';

export const AVAILABILITY_REFRESH_MS = 60_000;

export interface AvailabilityGridData {
  byDate: Record<string, AvailableSlotDto[]>;
  loading: boolean;
  error: string;
  updatedAt: number | null;
  refresh: () => void;
}

export function useAvailabilityGrid(input: {
  location: LocationDto | null;
  service: ServiceDto | null;
  barberId: string;
  days: DayOption[];
  enabled: boolean;
}): AvailabilityGridData {
  const { location, service, barberId, days, enabled } = input;
  const [byDate, setByDate] = useState<Record<string, AvailableSlotDto[]>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [updatedAt, setUpdatedAt] = useState<number | null>(null);
  // Старіші відповіді не перезаписують новіші (повільна дата після refresh).
  const requestId = useRef(0);
  const datesKey = days.map((day) => day.date).join(',');
  const locationId = location?.id ?? '';
  const serviceId = service?.id ?? '';

  const load = useCallback(
    async (silent: boolean) => {
      if (!enabled || !locationId || !serviceId) return;
      const ticket = ++requestId.current;
      const dates = datesKey ? datesKey.split(',') : [];
      if (!silent) setLoading(true);
      try {
        const pages = await Promise.all(
          dates.map((date) =>
            listSlots({
              locationId,
              date,
              serviceId,
              ...(barberId ? { barberId } : {}),
            })
          )
        );
        if (requestId.current !== ticket) return;
        const next: Record<string, AvailableSlotDto[]> = {};
        dates.forEach((date, index) => {
          next[date] = pages[index] ?? [];
        });
        setByDate(next);
        setError('');
        setUpdatedAt(Date.now());
      } catch {
        if (requestId.current !== ticket) return;
        setError('Не вдалося оновити вільні вікна');
      } finally {
        if (requestId.current === ticket) setLoading(false);
      }
    },
    [enabled, locationId, serviceId, barberId, datesKey]
  );

  useEffect(() => {
    if (!enabled || !locationId || !serviceId) return;
    void load(false);
  }, [enabled, locationId, serviceId, barberId, datesKey, load]);

  useEffect(() => {
    if (!enabled) return;
    const silent = () => void load(true);
    const onVisible = () => {
      if (document.visibilityState === 'visible') silent();
    };
    window.addEventListener('focus', silent);
    document.addEventListener('visibilitychange', onVisible);
    const timer = window.setInterval(silent, AVAILABILITY_REFRESH_MS);
    return () => {
      window.removeEventListener('focus', silent);
      document.removeEventListener('visibilitychange', onVisible);
      window.clearInterval(timer);
    };
  }, [enabled, load]);

  const refresh = useCallback(() => {
    void load(true);
  }, [load]);

  return { byDate, loading, error, updatedAt, refresh };
}
