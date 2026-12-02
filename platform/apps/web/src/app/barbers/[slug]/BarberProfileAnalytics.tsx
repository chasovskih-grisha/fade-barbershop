'use client';

import { useEffect } from 'react';
import { trackEvent } from '@/lib/analytics/analytics-core';

// Подія перегляду профілю: без неї довідник і профіль не мають спільної
// воронки з записом (T-4579 починається вже в /booking).
export function BarberProfileAnalytics({
  barberId,
  studioCount,
}: {
  barberId: string;
  studioCount: number;
}) {
  useEffect(() => {
    trackEvent('barber_profile_viewed', {
      barber_id: barberId,
      studio_count: studioCount,
    });
  }, [barberId, studioCount]);

  return null;
}
