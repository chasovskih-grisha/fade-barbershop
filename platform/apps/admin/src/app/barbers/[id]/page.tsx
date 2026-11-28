'use client';

// Хаб барбера (T-4527a): шапка зі статусом, read-графік і read-матриця;
// редагування лишається в списку /barbers.
import { useParams } from 'next/navigation';
import BarberHub from '../BarberHub';

export default function BarberHubPage() {
  const params = useParams<{ id: string }>();
  return <BarberHub barberId={params?.id ?? ''} />;
}
