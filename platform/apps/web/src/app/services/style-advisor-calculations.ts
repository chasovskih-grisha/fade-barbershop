import type { Service } from '@/lib/api/catalog';

export type HairType = 'classic' | 'fade' | 'long' | 'beard';
export type Urgency = 'express' | 'standard' | 'luxury';

export const HAIR_TYPES: Array<{ id: HairType; label: string; desc: string }> = [
  { id: 'fade', label: 'Fade / Crop', desc: 'Сучасні текстури' },
  { id: 'classic', label: 'Класика', desc: 'Діловий стиль' },
  { id: 'long', label: 'Подовжена', desc: 'Свобода форми' },
  { id: 'beard', label: 'Тільки борода', desc: 'Догляд & форма' },
];

export const URGENCIES: Array<{ id: Urgency; label: string; time: string }> = [
  { id: 'express', label: '⚡ Експрес', time: '~40 хв' },
  { id: 'standard', label: '☕ Стандарт', time: '~60 хв' },
  { id: 'luxury', label: '👑 Королівський', time: '~90 хв' },
];

const BEARD_NAME = /beard|бород/i;

function isBeardService(service: Service): boolean {
  return BEARD_NAME.test(service.name);
}

/** Quote only catalog rows the summary will print, so the total matches the lines. */
export function calculateSetTotals(
  services: Service[],
  includeBeard: boolean,
  hairType: HairType
): { lines: Service[]; totalPrice: number; totalDuration: number } {
  const beard = services.find(isBeardService);
  const haircut = services.find((service) => !isBeardService(service));
  const lines: Service[] = [];
  if (hairType === 'beard') {
    if (beard) lines.push(beard);
  } else if (haircut) {
    lines.push(haircut);
    if (includeBeard && beard) lines.push(beard);
  }
  return {
    lines,
    totalPrice: lines.reduce((sum, service) => sum + service.price, 0),
    totalDuration: lines.reduce((sum, service) => sum + service.duration, 0),
  };
}
