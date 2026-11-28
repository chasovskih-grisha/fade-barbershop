import { useEffect, useState } from 'react';
import { fetchLocations } from '../../../../lib/api/locations';
import { fetchBarberById, type BarberDto } from '../../../../lib/api/barbers';
import { fetchStudiosOfBarber, type StudioRoster } from '../../../../lib/api/studio-roster';

export interface BarberScreenData {
  barber: BarberDto | null;
  studios: StudioRoster[];
  loading: boolean;
  error: boolean;
}

/**
 * Дані екрану майстра (T-4867) і студії, де він працює (T-4861b). Збій
 * довідника студій не забирає профіль: секція просто не показується.
 */
export function useBarberScreen(slug: string): BarberScreenData {
  const [barber, setBarber] = useState<BarberDto | null>(null);
  const [studios, setStudios] = useState<StudioRoster[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let mounted = true;
    const studiosOf = (id: string) => fetchStudiosOfBarber(id).catch(() => [] as StudioRoster[]);

    fetchLocations()
      .then(async (locations) => {
        if (!mounted) return;
        const activeLocation = locations.find((location) => location.active) || locations[0];
        if (!activeLocation) {
          setError(true);
          return;
        }
        const found = await fetchBarberById(activeLocation.id, slug || '');
        if (!mounted) return;
        if (!found) {
          setError(true);
          return;
        }
        setBarber(found);
        const assignments = await studiosOf(found.id);
        if (mounted) setStudios(assignments);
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
  }, [slug]);

  return { barber, studios, loading, error };
}
