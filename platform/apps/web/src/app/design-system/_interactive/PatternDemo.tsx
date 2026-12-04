'use client';

import { useState } from 'react';
import { ChoiceTile, SlotPicker, StepIndicator } from '@fade/ui';
import { Example } from '../_components/Section';

const STEPS = ['Послуга', 'Час', 'Майстер', 'Оплата'];
const SLOTS = [
  { id: '1000', time: '10:00', state: 'busy' as const },
  { id: '1030', time: '10:30', state: 'free' as const },
  { id: '1100', time: '11:00', state: 'hold' as const },
  { id: '1130', time: '11:30', state: 'free' as const },
  { id: '1200', time: '12:00', state: 'free' as const },
  { id: '1230', time: '12:30', state: 'busy' as const },
];
const SERVICES = [
  { id: 'fade', title: 'Fade + борода', meta: '75 хв · 850 ₴' },
  { id: 'cut', title: 'Класична стрижка', meta: '45 хв · 550 ₴' },
];

/** Кроки, слоти і вибір послуги. */
export function PatternDemo() {
  const [slot, setSlot] = useState('1030');
  const [anyStaff, setAnyStaff] = useState(false);
  const [service, setService] = useState('fade');

  return (
    <>
      <Example label="Кроки і слоти">
        <StepIndicator steps={STEPS} current={1} />
        <div className="mt-4">
          <SlotPicker
            slots={SLOTS}
            value={slot}
            onChange={setSlot}
            anyStaff={{ selected: anyStaff, onToggle: () => setAnyStaff((value) => !value) }}
          />
        </div>
      </Example>
      <Example label="Вибір послуги">
        <div className="flex flex-col gap-2">
          {SERVICES.map((item) => (
            <ChoiceTile
              key={item.id}
              selected={service === item.id}
              onSelect={() => setService(item.id)}
            >
              <p>{item.title}</p>
              <p className="text-caption opacity-80">{item.meta}</p>
            </ChoiceTile>
          ))}
        </div>
      </Example>
    </>
  );
}
