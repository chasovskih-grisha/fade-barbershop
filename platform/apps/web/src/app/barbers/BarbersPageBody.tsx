import type { getBarbersByStudio } from '@/lib/api/studio-directory';
import { barbersJsonLd } from './barbers-json-ld';
import { BarbersClient } from './BarbersClient';
import { isBarberFilter } from './barbers-filter';
import { BarbersEmpty, BarbersError } from './BarbersStates';

type DirectoryResult = Awaited<ReturnType<typeof getBarbersByStudio>>;
type DirectoryParams = { filter?: string; q?: string; studio?: string };

export function BarbersPageBody({
  result,
  params,
}: {
  result: DirectoryResult;
  params: DirectoryParams;
}) {
  if (result.state === 'ok') return <BarbersReady studios={result.data} params={params} />;
  if (result.state === 'error') return <BarbersError message={result.message} />;
  // Порожній довідник і ненайденого не показуємо як помилку (T-4854).
  return <BarbersEmpty />;
}

function BarbersReady({
  studios,
  params,
}: {
  studios: Extract<DirectoryResult, { state: 'ok' }>['data'];
  params: DirectoryParams;
}) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://fade.com.ua';
  // T-4851: структуровані дані картки будуються з самого запису, тож майстер
  // без ролі не отримує вигаданої посади.
  const jsonLd = barbersJsonLd(
    studios.flatMap((studio) => studio.barbers),
    siteUrl
  );
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <BarbersClient
        studios={studios}
        initialFilter={isBarberFilter(params.filter) ? params.filter : 'all'}
        initialQuery={typeof params.q === 'string' ? params.q : ''}
        initialStudio={typeof params.studio === 'string' ? params.studio : 'all'}
      />
    </>
  );
}
