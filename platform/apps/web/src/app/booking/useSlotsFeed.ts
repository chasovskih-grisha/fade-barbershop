'use client';

// Слоти екрана 3 у двох зрізах: вибраний день (waitlist, партія) і сітка
// всіх 14 днів. Виокремлено з useBookingData за LOC-гейтом.
import { useState } from 'react';
import { listSlots } from './bookingApi';
import { cancellable, noopCleanup } from './cancellable';
import { useAvailabilityGrid } from './useAvailabilityGrid';
import type { DayOption } from './dateStrip';
import type { PartyMode } from './party-flow';
import type { WaitlistInfo } from './useWaitlist.types';
import type { AvailableSlotDto, LocationDto, ServiceDto } from './types';

interface Input {
  location: LocationDto | null;
  service: ServiceDto | null;
  barberId: string;
  date: string;
  fulfillmentMode?: PartyMode | null;
  grid: { days: DayOption[]; enabled: boolean };
  setLoading: (loading: boolean) => void;
  setError: (error: string) => void;
  setWaitlist: (waitlist: WaitlistInfo) => void;
}

export function useSlotsFeed(input: Input) {
  const { location, service, barberId, date, fulfillmentMode, grid } = input;
  const [slots, setSlots] = useState<AvailableSlotDto[]>([]);
  const availability = useAvailabilityGrid({
    location,
    service,
    barberId,
    days: grid.days,
    enabled: grid.enabled,
  });

  const loadSlots = (hideWaitlist: boolean) => {
    if (!location || !service) return noopCleanup;
    return cancellable(
      listSlots({
        locationId: location.id,
        date,
        serviceId: service.id,
        ...(barberId ? { barberId } : {}),
        ...(fulfillmentMode ? { fulfillmentMode } : {}),
      }),
      {
        onSuccess: (s) => {
          setSlots(s);
          input.setError('');
          if (hideWaitlist && s.length > 0) input.setWaitlist({});
        },
        onError: () => input.setError('Не вдалося завантажити слоти'),
        setLoading: input.setLoading,
      }
    );
  };

  return { slots, availability, loadSlots, retrySlots: () => loadSlots(false) };
}
