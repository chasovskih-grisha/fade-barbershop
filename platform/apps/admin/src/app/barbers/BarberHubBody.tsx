'use client';

// Розмітка хаба барбера (T-4527a): шапка зі статусом, read-графік і
// read-матриця з переходом у редагування — редактори живуть у списку /barbers.
import Link from 'next/link';
import { Avatar, Badge, Button, Card, EmptyState } from '@fade/ui';
import { BarberHubSchedule } from './BarberHubSchedule';
import {
  barberStatusLabel,
  barberTitle,
  type HubBarber,
  type HubLocation,
  type ScheduleWindow,
} from './barber-hub-model';

export function BarberHubBody({
  barber,
  location,
  windows,
  services,
  busy,
  onToggle,
}: {
  barber: HubBarber;
  location: HubLocation | null;
  windows: ScheduleWindow[];
  services: string[];
  busy: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <Card className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Avatar
            src={barber.photo?.url ?? null}
            name={barberTitle(barber)}
            {...(barber.photo ? { alt: barber.photo.alt } : {})}
          />
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-h3 text-fg">{barberTitle(barber)}</h1>
            <p className="text-caption text-fg-secondary tabular-nums">{barber.phone}</p>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={barber.active ? 'success' : 'danger'}>
                {barberStatusLabel(barber.active)}
              </Badge>
              {barber.selfSchedule ? <Badge tone="info">Самопогоджує графік</Badge> : null}
              {location ? <Badge>{location.name}</Badge> : <Badge>Без локації</Badge>}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/barbers" className="text-body text-accent-blue underline">
            Редагувати графік, матрицю і фото
          </Link>
          <Button
            variant={barber.active ? 'ghost' : 'secondary'}
            size="md"
            disabled={busy}
            onClick={onToggle}
          >
            {barber.active ? 'Деактивувати' : 'Активувати'}
          </Button>
        </div>
      </Card>

      <Card>
        <BarberHubSchedule windows={windows} />
      </Card>

      <Card>
        <h2 className="mb-2 font-display text-h4 text-fg">Матриця послуг</h2>
        {services.length === 0 ? (
          <EmptyState
            title="Немає послуг"
            description="Локацію не закріплено або матриця порожня."
          />
        ) : (
          <ul className="flex flex-wrap gap-2">
            {services.map((service) => (
              <li key={service}>
                <Badge>{service}</Badge>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
