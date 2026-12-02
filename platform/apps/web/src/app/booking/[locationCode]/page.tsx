import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getLocationByCode } from '@/lib/api/locations';
import { pageMetadata } from '@/lib/metadata';
import BookingPage from '../page';
import { bookingLocationId } from '../location-entry';

// T-4532: canonical quick-booking entry /booking/{location-code}. The code is
// resolved on the server; an unknown or inactive code is never swapped for
// another location — it returns 404 instead.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locationCode: string }>;
}): Promise<Metadata> {
  const { locationCode } = await params;
  const locationId = bookingLocationId(await getLocationByCode(locationCode));
  return pageMetadata({
    title: 'Онлайн-запис',
    path: `/booking/${locationCode}`,
    noIndex: !locationId,
  });
}

export default async function LocationBookingPage({
  params,
}: {
  params: Promise<{ locationCode: string }>;
}) {
  const { locationCode } = await params;
  const locationId = bookingLocationId(await getLocationByCode(locationCode));
  if (!locationId) notFound();
  return <BookingPage initialLocationId={locationId} />;
}
