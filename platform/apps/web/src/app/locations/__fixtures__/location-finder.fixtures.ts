import type { Location } from '@/lib/api/locations';

export const studio = (over: Partial<Location>): Location => ({
  id: 'loc-1',
  code: 'CODE',
  name: 'Fade',
  address: 'вул. Тестова, 1',
  lat: 50.44,
  lng: 30.49,
  phone: null,
  email: null,
  active: true,
  hours: [],
  chairs: [],
  channels: [],
  photos: [],
  logo: null,
  ...over,
});

export const locations = [
  studio({ id: 'b1', name: 'Fade на Баумана', address: 'вул. Баумана, 1' }),
  studio({ id: 'k1', name: 'Fade Хрещатик', address: 'вул. Хрещатик, 22' }),
];
