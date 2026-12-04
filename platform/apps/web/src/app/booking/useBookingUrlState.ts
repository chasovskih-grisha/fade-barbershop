'use client';

// Синхронізація стану флоу з адресою (T-4617c): крок і вибір живуть в URL,
// тож перезавантаження чи повернення назад не втрачає прогрес.

import { useEffect } from 'react';
import { syncBookingUrl } from './booking-url';

export function useBookingUrlState(state: {
  step: number;
  locationId?: string | undefined;
  serviceId?: string | undefined;
  barberId?: string | undefined;
}): void {
  const { step, locationId, serviceId, barberId } = state;
  useEffect(() => {
    syncBookingUrl({ step, location: locationId, service: serviceId, barber: barberId });
  }, [step, locationId, serviceId, barberId]);
}
