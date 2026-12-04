'use client';

import { useState } from 'react';
import { AlertBanner, CalendarDay, ChatBubble, Tabs } from '@fade/ui';
import { Example } from '../_components/Section';

/** День календаря, чат і банер в одних вкладках. */
export function PatternSurfaces() {
  const [tab, setTab] = useState('day');

  return (
    <Example label="День, чат, банер">
      <Tabs
        value={tab}
        onChange={setTab}
        items={[
          {
            id: 'day',
            label: 'День',
            content: (
              <CalendarDay
                label="Пт"
                dateLabel="4"
                isToday
                visits={[
                  { id: 'a', time: '10:30', status: 'confirmed' },
                  { id: 'b', time: '13:00', status: 'booked' },
                ]}
              />
            ),
          },
          {
            id: 'chat',
            label: 'Чат',
            content: (
              <div className="flex flex-col gap-2">
                <ChatBubble author="staff" text="Вікно на 10:30 вільне." time="09:12" />
                <ChatBubble author="client" text="Беру." time="09:13" />
                <ChatBubble author="system" text="Візит підтверджено" />
              </div>
            ),
          },
          {
            id: 'alert',
            label: 'Банер',
            content: (
              <AlertBanner
                tone="info"
                title="Депозит утримується 4 години"
                description="Скасування пізніше не повертає депозит."
              />
            ),
          },
        ]}
      />
    </Example>
  );
}
