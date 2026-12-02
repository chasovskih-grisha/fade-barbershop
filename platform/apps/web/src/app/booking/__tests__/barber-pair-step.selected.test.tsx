import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import BarberPairStep from '../steps/BarberPairStep';
import type { PairCandidate } from '../party-flow';

const CANDIDATES: PairCandidate[] = [
  { id: 'b1', name: 'Олексій', eligible: true },
  { id: 'b2', name: 'Дмитро', eligible: true },
];

const NOOP = {
  onToggle: () => undefined,
  onAny: () => undefined,
  onBack: () => undefined,
  onNext: () => undefined,
};

function card(id: string): HTMLElement {
  const el = screen.getByTestId(id).closest<HTMLElement>('[class*="rounded-card"]');
  if (!el) throw new Error('Картку пари не знайдено');
  return el;
}

describe('BarberPairStep selected card (T-4742)', () => {
  it('обрана пара бере кістяну плитку слота, а невибрані картки — ні', () => {
    render(<BarberPairStep candidates={CANDIDATES} selected={['b1']} problem={null} {...NOOP} />);

    expect(card('party-pair-b1').className).toContain('bg-accent');
    expect(card('party-pair-b1').className).toContain('text-accent-fg');
    expect(card('party-pair-b2').className).not.toContain('bg-accent');
    expect(card('party-pair-any').className).not.toContain('bg-accent');
  });

  it('«будь-які два вільні» обрано за замовчуванням — та сама плитка', () => {
    render(<BarberPairStep candidates={CANDIDATES} selected={[]} problem={null} {...NOOP} />);

    expect(card('party-pair-any').className).toContain('bg-accent');
    expect(card('party-pair-any').className).toContain('text-accent-fg');
  });
});
