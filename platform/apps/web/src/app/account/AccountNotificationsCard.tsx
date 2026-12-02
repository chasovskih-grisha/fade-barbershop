'use client';

import { Card, Toggle, Button } from '@fade/ui';
import type { NotificationPreferences } from './notification-preferences';
import { saveErrorText, saveSuccessText } from './section-save-message';

const CHANNELS: ReadonlyArray<{
  key: keyof NotificationPreferences;
  title: string;
  hint: string;
}> = [
  {
    key: 'smsReminders',
    title: 'SMS-нагадування',
    hint: 'Отримувати нагадування про візит за 2 години',
  },
  {
    key: 'emailUpdates',
    title: 'Email-підтвердження',
    hint: 'Деталі запису, чеки та зміна статусу візиту',
  },
  {
    key: 'pushNotifications',
    title: 'Push-сповіщення',
    hint: 'Сповіщення в браузері про статус запису та майстра',
  },
  {
    key: 'marketingOffers',
    title: 'Маркетингові пропозиції',
    hint: 'Спеціальні знижки, подарункові акції та новинки',
  },
];

export function AccountNotificationsCard({
  preferences,
  saving,
  loaded,
  canSave,
  saveStatus,
  onChange,
  onSave,
}: {
  preferences: NotificationPreferences;
  saving: boolean;
  loaded: boolean;
  canSave: boolean;
  saveStatus: 'idle' | 'success' | 'error';
  onChange: (key: keyof NotificationPreferences, value: boolean) => void;
  onSave: () => void;
}) {
  const disabled = saving || !loaded;

  return (
    <Card className="flex flex-col gap-6 p-6">
      <div className="flex flex-col gap-1">
        <h2 className="font-display text-display">Сповіщення</h2>
        <p className="text-body-s text-fg-secondary">
          Керуйте каналами та типами сповіщень про ваші візити та записи.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        {CHANNELS.map((channel) => (
          <div
            key={channel.key}
            className="flex items-center justify-between py-2 border-b border-line/40 last:border-b-0"
          >
            <div className="flex flex-col gap-0.5">
              <span className="font-text text-body font-medium">{channel.title}</span>
              <span className="text-body-s text-fg-secondary">{channel.hint}</span>
            </div>
            <Toggle
              label={channel.title}
              checked={preferences[channel.key]}
              onChange={(e) => onChange(channel.key, e.target.checked)}
              disabled={disabled}
            />
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <Button size="md" onClick={onSave} disabled={!canSave || disabled} className="w-fit">
          {saving ? 'Збереження...' : 'Зберегти налаштування'}
        </Button>
        {saveStatus === 'success' && (
          <p className="text-body-s text-success">{saveSuccessText('notifications')}</p>
        )}
        {saveStatus === 'error' && (
          <p role="alert" className="text-body-s text-danger">
            {saveErrorText('notifications')}
          </p>
        )}
      </div>
    </Card>
  );
}
