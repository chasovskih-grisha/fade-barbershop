'use client';

// Хаб барбера (T-4527a): стани завантаження, помилки й «не знайдено»;
// успішна розмітка — в BarberHubBody. Деактивація — той самий маршрут MNG-ADM-05.
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { AlertBanner, Skeleton } from '@fade/ui';
import { BarberHubBody } from './BarberHubBody';
import { useBarberHub } from './use-barber-hub';

export default function BarberHub({ barberId }: { barberId: string }) {
  const router = useRouter();
  const { barber, location, windows, services, loading, error, reload } = useBarberHub(barberId);
  const [busy, setBusy] = useState(false);

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton variant="rect" className="h-20" />
        <Skeleton variant="rect" className="h-40" />
      </div>
    );
  }

  if (error) {
    return (
      <AlertBanner tone="error" title="Помилка" action={{ label: 'Повторити', onClick: reload }}>
        Не вдалося завантажити барбера.
      </AlertBanner>
    );
  }

  if (!barber) {
    return (
      <AlertBanner
        tone="error"
        title="Барбера не знайдено"
        action={{ label: 'До списку барберів', onClick: () => router.push('/barbers') }}
      >
        Можливо, його видалено.
      </AlertBanner>
    );
  }

  const toggle = async () => {
    setBusy(true);
    const action = barber.active ? 'deactivate' : 'activate';
    await fetch(`/admin/barbers/${barber.id}/${action}`, {
      method: 'POST',
      credentials: 'include',
    }).catch(() => undefined);
    await reload();
    setBusy(false);
  };

  return (
    <BarberHubBody
      barber={barber}
      location={location}
      windows={windows}
      services={services}
      busy={busy}
      onToggle={() => void toggle()}
    />
  );
}
