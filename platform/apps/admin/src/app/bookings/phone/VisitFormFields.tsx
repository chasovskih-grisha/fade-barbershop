'use client';

// Поля форми візиту (T-4409/T-4738, пін T-4713b): локація → послуга → барбер → дата → слот.
import { useMemo, useState } from 'react';
import { dateOptionsFrom } from './date-options';
import { PhonePin } from './PhonePin';
import { whenFact } from './phone-pin';
import { SlotSection } from './slot-section';
import { useLocationServices } from './useLocationServices';
import { useVisitSlots } from './use-visit-slots';
import { VisitHiddenFields } from './visit-hidden-fields';
import { VisitRefFields } from './visit-ref-fields';
import type { BarberOption, LocationOption, RefsState } from './useVisitRefs';

interface VisitFormFieldsProps {
  phone: string;
  onEditClient: () => void;
  locations: LocationOption[];
  barbers: BarberOption[];
  refsState: RefsState;
  serviceId: string;
  onServiceChange: (id: string) => void;
}

export function VisitFormFields({
  phone,
  onEditClient,
  locations,
  barbers,
  refsState,
  serviceId,
  onServiceChange,
}: VisitFormFieldsProps) {
  const [locationId, setLocationId] = useState('');
  const [date, setDate] = useState('');
  const [barberId, setBarberId] = useState('');
  const dates = useMemo(() => dateOptionsFrom(refsState), [refsState]);
  const { services } = useLocationServices(locationId);
  const duration = services.find((service) => service.id === serviceId)?.duration ?? 0;
  const { slots, loading, error, picked, setPicked } = useVisitSlots({
    ready: refsState === 'ready',
    locationId,
    serviceId,
    duration,
    date,
    barberId,
  });

  // Зміна локації прибирає послугу, якої нова локація не має (T-4738b).
  const chooseLocation = (next: string): void => {
    setLocationId(next);
    onServiceChange('');
    setPicked(null);
  };

  // Будь-який новий вибір скидає обраний слот — і факт «коли» у піні разом із ним.
  const choose =
    (apply: (next: string) => void) =>
    (next: string): void => {
      apply(next);
      setPicked(null);
    };

  const locationName = locations.find((item) => item.id === locationId)?.name;
  const barberName = barbers.find((item) => item.id === barberId)?.name;

  return (
    <>
      <PhonePin
        phone={phone}
        locationName={locationName}
        barberName={barberName}
        when={whenFact(date, picked) ?? undefined}
        onChangeClient={onEditClient}
      />
      <VisitRefFields
        locations={locations}
        services={services}
        barbers={barbers}
        dates={dates}
        refsState={refsState}
        locationId={locationId}
        serviceId={serviceId}
        barberId={barberId}
        date={date}
        onLocation={chooseLocation}
        onService={choose(onServiceChange)}
        onBarber={choose(setBarberId)}
        onDate={choose(setDate)}
      />

      <SlotSection
        slots={slots}
        loading={loading}
        error={error}
        date={date}
        barberId={barberId}
        picked={picked}
        onPick={setPicked}
      />

      <VisitHiddenFields
        serviceId={serviceId}
        serviceDuration={duration}
        date={date}
        barberId={barberId}
        picked={picked}
      />
    </>
  );
}
