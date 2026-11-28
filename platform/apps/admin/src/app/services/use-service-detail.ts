'use client';

// Завантаження однієї послуги з каталогу для картки (T-4526a): список
// /admin/services уже містить тривалості й ціни за локаціями, тож окремий
// маршрут деталі не потрібен. Стани — loading/error/not found, як T-4516.
import { useCallback, useEffect, useState } from 'react';
import type { CatalogService, ServiceLocation } from './service-types';

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { credentials: 'include' });
  if (!response.ok) throw new Error(url);
  return (await response.json()) as T;
}

export function useServiceDetail(serviceId: string) {
  const [service, setService] = useState<CatalogService | null>(null);
  const [locations, setLocations] = useState<ServiceLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const [services, places] = await Promise.all([
        getJson<CatalogService[]>('/admin/services'),
        getJson<ServiceLocation[]>('/admin/locations'),
      ]);
      setService(services.find((item) => item.id === serviceId) ?? null);
      setLocations(places);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [serviceId]);

  useEffect(() => {
    void load();
  }, [load]);

  return { service, locations, loading, error, retry: () => void load() };
}
