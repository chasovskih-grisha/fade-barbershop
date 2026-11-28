'use client';

// Картка послуги (T-4526a): інфо-половина сторінки — шапка, тривалості,
// матриця цін за локаціями і «хто виконує» з матриці T-4521.
import { useParams } from 'next/navigation';
import ServiceDetail from '../ServiceDetail';

export default function ServiceDetailPage() {
  const params = useParams<{ id: string }>();
  return <ServiceDetail serviceId={params?.id ?? ''} />;
}
