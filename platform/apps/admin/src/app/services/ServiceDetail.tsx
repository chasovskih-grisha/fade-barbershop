'use client';

// Картка послуги (T-4526a): стани завантаження, помилки й «не знайдено»,
// успішна розмітка — в ServiceDetailBody. Редагування лишається в списку.
import { useRouter } from 'next/navigation';
import { AlertBanner, Skeleton } from '@fade/ui';
import { ServiceDetailBody } from './ServiceDetailBody';
import { useServiceDetail } from './use-service-detail';

export default function ServiceDetail({ serviceId }: { serviceId: string }) {
  const router = useRouter();
  const { service, locations, loading, error, retry } = useServiceDetail(serviceId);

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton variant="rect" className="h-10 w-64" />
        <Skeleton variant="rect" className="h-40" />
      </div>
    );
  }

  if (error) {
    return (
      <AlertBanner tone="error" title="Помилка" action={{ label: 'Повторити', onClick: retry }}>
        Не вдалося завантажити послугу.
      </AlertBanner>
    );
  }

  if (!service) {
    return (
      <AlertBanner
        tone="error"
        title="Послугу не знайдено"
        action={{ label: 'До списку послуг', onClick: () => router.push('/services') }}
      >
        Можливо, її видалено.
      </AlertBanner>
    );
  }

  return <ServiceDetailBody service={service} locations={locations} />;
}
