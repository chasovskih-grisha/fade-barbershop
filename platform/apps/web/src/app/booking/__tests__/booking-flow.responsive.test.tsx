import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import ServiceStep from '../steps/ServiceStep';
import BarberStep from '../steps/BarberStep';
import type { BarberDto, ServiceDto } from '../types';

// T-053i: картки вибору — mobile-first сітка (1 → 2 → 3 колонки) і touch-цілі ≥ 44px.
const GRID = ['grid-cols-1', 'md:grid-cols-2', 'lg:grid-cols-3'];

const SERVICES: ServiceDto[] = [
  { id: 'svc-1', name: 'Чоловіча стрижка', duration: 50, price: 600 },
  { id: 'svc-2', name: 'Гоління', duration: 30, price: 400 },
];

const BARBERS: BarberDto[] = [
  { id: '', name: 'Будь-який барбер', any: true },
  { id: 'br-1', name: 'Олег' },
];

function gridOf(card: Element): HTMLElement {
  const grid = card.closest('[class*="grid-cols-1"]');
  if (!grid) throw new Error('Сітку карток не знайдено');
  return grid as HTMLElement;
}

describe('booking flow responsive layout (T-053i)', () => {
  it('сітка послуг має одну колонку на мобільному, дві на планшеті, три на десктопі', () => {
    render(<ServiceStep services={SERVICES} onBack={() => {}} onSelect={() => {}} />);
    const grid = gridOf(screen.getByText('Чоловіча стрижка'));
    for (const cls of GRID) expect(grid.className).toContain(cls);
  });

  it('картка послуги тримає touch-ціль 44px', () => {
    render(<ServiceStep services={SERVICES} onBack={() => {}} onSelect={() => {}} />);
    const card = screen.getByText('Чоловіча стрижка').closest('[role="button"]');
    if (!card) throw new Error('Картку послуги не знайдено');
    expect(card.className).toContain('min-h-11');
  });

  it('сітка барберів і картка барбера повторюють ті самі правила', () => {
    render(<BarberStep barbers={BARBERS} onBack={() => {}} onSelect={() => {}} />);
    const card = screen.getByText('Олег').closest('[role="button"]');
    if (!card) throw new Error('Картку барбера не знайдено');
    for (const cls of GRID) expect(gridOf(card).className).toContain(cls);
    expect(card.className).toContain('min-h-11');
  });
});
