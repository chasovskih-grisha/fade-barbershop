'use client';

// Дані флоу запису (T-041): каталог і барбери локації + вільні слоти на дату.
// Відокремлено від стану виборів за LOC-гейтом (ADR 0019).
// T-053h: waitlist integration
import { useEffect, useLayoutEffect, useState } from 'react';
import { listBarbers, listServices } from './bookingApi';
import { cancellable, noopCleanup } from './cancellable';
import { isPartyService } from './party-flow';
import type { PartyMode } from './party-flow';
import { useWaitlist } from './useWaitlist';
import { useSlotsFeed } from './useSlotsFeed';
import type { DayOption } from './dateStrip';
import type { BarberDto, LocationDto, ServiceDto } from './types';

export function useBookingData(input: {
  location: LocationDto | null;
  service: ServiceDto | null;
  barberId: string;
  date: string;
  fulfillmentMode?: PartyMode | null;
  /** Сітка вільних вікон (екран 3): вмикається лише на кроці слоту. */
  grid: { days: DayOption[]; enabled: boolean };
}) {
  const { location, service, barberId, date, fulfillmentMode, grid } = input;
  const [services, setServices] = useState<ServiceDto[]>([]);
  const [barbers, setBarbers] = useState<BarberDto[]>([]);
  // T-4521c: повний склад локації для вибору пари — окремо від виконавців послуги.
  const [roster, setRoster] = useState<BarberDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  // До першого кадру після зміни вибору тримаємо скелетон, а не «каталог порожній».
  const requestKey = `${location?.id ?? ''}|${service?.id ?? ''}|${date}|${barberId}|${fulfillmentMode ?? ''}`;
  useLayoutEffect(() => {
    if (location) setLoading(true);
  }, [requestKey, location]);

  const waitlistFeature = useWaitlist({ location, service, barberId, date, setLoading, setError });
  const slotsFeed = useSlotsFeed({
    location,
    service,
    barberId,
    date,
    ...(fulfillmentMode ? { fulfillmentMode } : {}),
    grid,
    setLoading,
    setError,
    setWaitlist: waitlistFeature.setWaitlist,
  });

  const loadServices = () => {
    if (!location) return noopCleanup;
    return cancellable(listServices(location.id), {
      onSuccess: (s) => {
        setServices(s);
        setError('');
      },
      onError: () => setError('Не вдалося завантажити послуги'),
      setLoading,
    });
  };

  // Крок 2 (T-4521): барбери звужуються до тих, хто виконує обрану послугу.
  const loadBarbers = (reportError: boolean) => {
    if (!location) return noopCleanup;
    return cancellable(listBarbers(location.id, service?.id), {
      onSuccess: (b) => {
        setBarbers(b);
        if (reportError) setError('');
      },
      onError: reportError
        ? () => setError('Не вдалося завантажити барберів')
        : () => setBarbers([]),
      setLoading: reportError ? setLoading : undefined,
    });
  };

  const loadRoster = () => {
    if (!location || !isPartyService(service)) return noopCleanup;
    return cancellable(listBarbers(location.id), {
      onSuccess: setRoster,
      onError: () => setRoster([]),
    });
  };

  useEffect(() => loadServices(), [location]);
  useEffect(() => loadBarbers(false), [location, service]);
  useEffect(() => loadRoster(), [location, service]);
  useEffect(() => slotsFeed.loadSlots(true), [location, service, date, barberId, fulfillmentMode]);

  return {
    services,
    barbers,
    roster,
    loading,
    error,
    setError,
    ...slotsFeed,
    ...waitlistFeature,
    retryServices: loadServices,
    retryBarbers: () => loadBarbers(true),
  };
}
