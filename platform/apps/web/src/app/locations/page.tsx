// Локації: три різні екрани з LoadableList (T-4513) — дані, порожній каталог
// і помилка API. Помилка не згортається в порожній список: інакше збій бекенду
// виглядає як «студій ще немає» і гість не розуміє, що сталося.
// Заголовок спільний для всіх станів (LocationHeader), дані — LocationsExplorer.

import { EmptyState } from '@fade/ui';
import { Metadata } from 'next';
import { pageMetadata } from '@/lib/metadata';
import { getLocations } from '@/lib/api/locations';
import { BOOKING_OPENS_SOON_TEXT } from '@/lib/booking-availability';
import { ErrorState } from '@/app/components/states/ErrorState';
import { LocationBreadcrumb } from './LocationBreadcrumb';
import { LocationsExplorer } from './LocationsExplorer';
import { LocationNetworkStandard } from './LocationNetworkStandard';
import { LocationsHeader } from './LocationsHeader';

export const metadata: Metadata = pageMetadata({
  title: 'Локації — Fade',
  description:
    'Студії Fade: адреси, години роботи, послуги та онлайн-запис. Будьмо першими, хто відвідає нову локацію.',
  path: '/locations',
});

export default async function LocationsPage() {
  const result = await getLocations();

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-24 md:py-32 bg-surface">
      <div className="flex flex-col gap-10 border-line">
        <LocationBreadcrumb className="text-display" />
        <LocationsHeader />

        {result.state === 'error' && <ErrorState message={result.message} />}

        {(result.state === 'empty' || result.state === 'notFound') && (
          <EmptyState
            title="Локацій ще немає"
            description={BOOKING_OPENS_SOON_TEXT}
            className="mx-auto w-full max-w-2xl"
          />
        )}

        {result.state === 'ok' && (
          <>
            <LocationsExplorer locations={result.data} />
            <LocationNetworkStandard />
          </>
        )}
      </div>
    </div>
  );
}
