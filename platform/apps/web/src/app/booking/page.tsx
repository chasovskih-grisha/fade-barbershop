'use client';

// Флоу запису (T-041, booking-flow.md екрани 0–5): локація → послуга →
// барбер → слот (стрічка дат 14 днів) → зачіска/коментар → підтвердження через
// POST /booking/bookings (канал аналітики 'web' ставить сервер — ANL-004).
import { useEffect, useState } from 'react';
import { StepIndicator } from '@fade/ui';
import BookingHeader from './BookingHeader';
import BookingSummary from './BookingSummary';
import { STEPS, useBookingFlow } from './useBookingFlow';
import { useBookingUrlState } from './useBookingUrlState';
import { readResumeStep } from './booking-url';
import { useStepFocus } from './useStepFocus';
import { BookingStepBody } from './booking-step-body';
import { bookingAnalytics } from '@/lib/analytics';

export default function BookingPage({ initialLocationId }: { initialLocationId?: string }) {
  // T-4617c: ?step= повертає людину на той самий крок після перезавантаження.
  const [resumeStep] = useState(() =>
    readResumeStep(typeof window === 'undefined' ? '' : window.location.search)
  );
  const flow = useBookingFlow({
    ...(initialLocationId ? { initialLocationId } : {}),
    ...(typeof resumeStep === 'number' ? { resumeStep } : {}),
  });
  const { stepRef, errorRef } = useStepFocus(flow.step, flow.error);
  useBookingUrlState({
    step: flow.step,
    locationId: flow.location?.id,
    serviceId: flow.service?.id,
    barberId: flow.barberId,
  });
  // T-4618: воронка міряє показані кроки, а не лише дотики до полів.
  useEffect(() => {
    const name = STEPS[flow.step] ?? 'Готово';
    bookingAnalytics.stepViewed(name, flow.step);
  }, [flow.step]);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-4 md:py-10">
      <BookingHeader loading={flow.loading} />
      <BookingSummary flow={flow} />
      <div className="flex flex-col gap-2">
        <StepIndicator steps={STEPS} current={flow.step} />
        {/* Анонс кроку (T-053av): і видимий підпис, і живий регіон для скрін-рідера. */}
        <p role="status" aria-live="polite" className="text-caption text-fg-secondary">
          {`Крок ${Math.min(flow.step + 1, STEPS.length)} з ${STEPS.length}: ${STEPS[flow.step] ?? 'Готово'}`}
        </p>
      </div>
      {flow.error && (
        <p
          ref={errorRef}
          tabIndex={-1}
          role="alert"
          className="text-body rounded-card bg-surface-sunken border border-line p-4 text-fg font-medium outline-none"
        >
          {flow.error}
        </p>
      )}
      <div ref={stepRef} tabIndex={-1} data-testid="booking-step" className="outline-none">
        <BookingStepBody flow={flow} />
      </div>
    </div>
  );
}
