import { useEffect, useState } from 'react';
import { fetchServices, type ServiceDto } from '../../../../lib/api/catalog';

export interface BarberServicesData {
  services: ServiceDto[];
  loading: boolean;
  failed: boolean;
}

/** Послуги й ціни профілю: збій каталогу не забирає саму сторінку майстра. */
export function useBarberServices(): BarberServicesData {
  const [services, setServices] = useState<ServiceDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let mounted = true;
    fetchServices()
      .then((list) => {
        if (mounted) setServices(list.filter((service) => service.active !== false));
      })
      .catch(() => {
        if (mounted) setFailed(true);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  return { services, loading, failed };
}
