import { useCallback, useEffect, useState } from 'react';
import { fetchBarberAcrossStudios, type StudioRoster } from '../../../../lib/api/studio-roster';
import type { BarberDto } from '../../../../lib/api/barbers';

export interface BarberScreenData {
  barber: BarberDto | null;
  studios: StudioRoster[];
  loading: boolean;
  /** Помилка запиту, а не відсутній майстер — екран пропонує повтор. */
  error: boolean;
  retry: () => void;
}

/**
 * Дані екрану майстра (T-4867) і студії, де він працює (T-4861b). Пошук іде
 * по всіх студіях, як на сайті: перша локація не вирішує, чи існує людина.
 */
export function useBarberScreen(slug: string): BarberScreenData {
  const [barber, setBarber] = useState<BarberDto | null>(null);
  const [studios, setStudios] = useState<StudioRoster[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(false);

    fetchBarberAcrossStudios(slug || '')
      .then((found) => {
        if (!mounted) return;
        if (!found) {
          setBarber(null);
          setStudios([]);
          return;
        }
        setBarber(found.barber);
        setStudios(found.studios);
      })
      .catch(() => {
        if (mounted) setError(true);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [slug, attempt]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  return { barber, studios, loading, error, retry };
}
