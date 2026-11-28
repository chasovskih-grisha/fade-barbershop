'use client';

// Дані хаба барбера (T-4527a): барбер зі списку /admin/barbers, перша його
// локація зі staff-призначень, read-режим графіка T-4415 і матриці T-4521.
import { useCallback, useEffect, useState } from 'react';
import { assignedServiceIds, locationServices } from './barber-matrix-data';
import {
  assignedServiceNames,
  type HubBarber,
  type HubLocation,
  type ScheduleWindow,
} from './barber-hub-model';

type StaffAssignment = { id: string; barberId: string };

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { credentials: 'include' });
  if (!response.ok) throw new Error(url);
  return (await response.json()) as T;
}

const NO_WINDOWS: { windows: ScheduleWindow[] } = { windows: [] };

async function firstLocation(barberId: string, places: HubLocation[]): Promise<HubLocation | null> {
  const staffs = await Promise.all(
    places.map((place) =>
      getJson<StaffAssignment[]>(`/admin/locations/${place.id}/staff`).catch(() => [])
    )
  );
  const index = staffs.findIndex((staff) => staff.some((item) => item.barberId === barberId));
  return index === -1 ? null : (places[index] ?? null);
}

async function loadBlocks(barberId: string, locationId: string) {
  const [schedule, catalog, assigned] = await Promise.all([
    getJson<{ windows: ScheduleWindow[] }>(
      `/admin/barbers/${barberId}/availability/${locationId}`
    ).catch(() => NO_WINDOWS),
    locationServices(locationId),
    assignedServiceIds(barberId, locationId),
  ]);
  return {
    windows: schedule.windows ?? [],
    services: assignedServiceNames(catalog, assigned),
  };
}

export function useBarberHub(barberId: string) {
  const [barber, setBarber] = useState<HubBarber | null>(null);
  const [location, setLocation] = useState<HubLocation | null>(null);
  const [windows, setWindows] = useState<ScheduleWindow[]>([]);
  const [services, setServices] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const [barbers, places] = await Promise.all([
        getJson<HubBarber[]>('/admin/barbers'),
        getJson<HubLocation[]>('/admin/locations'),
      ]);
      const found = barbers.find((item) => item.id === barberId) ?? null;
      const place = found ? await firstLocation(barberId, places) : null;
      const blocks = place ? await loadBlocks(barberId, place.id) : null;
      setBarber(found);
      setLocation(place);
      setWindows(blocks?.windows ?? []);
      setServices(blocks?.services ?? []);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [barberId]);

  useEffect(() => {
    void load();
  }, [load]);

  return { barber, location, windows, services, loading, error, reload: load };
}
