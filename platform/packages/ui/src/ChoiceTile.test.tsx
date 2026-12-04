import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ChoiceTile, choiceTileClass } from './ChoiceTile';

describe('ChoiceTile', () => {
  it('обрана плитка має акцентну поверхню, невибрана — нейтральну', () => {
    const { rerender } = render(
      <ChoiceTile selected={false} onSelect={() => undefined}>
        Послуга
      </ChoiceTile>
    );
    const tile = screen.getByRole('button', { name: 'Послуга' });
    expect(tile).toHaveAttribute('aria-pressed', 'false');
    expect(tile.className).toContain('bg-surface-raised');
    expect(tile.className).not.toContain('bg-accent');

    rerender(
      <ChoiceTile selected onSelect={() => undefined}>
        Послуга
      </ChoiceTile>
    );
    const selected = screen.getByRole('button', { name: 'Послуга' });
    expect(selected).toHaveAttribute('aria-pressed', 'true');
    expect(selected.className).toContain('bg-accent');
    expect(selected.className).toContain('text-accent-fg');
    expect(selected.className).toContain('font-medium');
    expect(selected.className).not.toContain('bg-surface-raised');
  });

  it('вибирається кліком і з клавіатури (Enter/Space)', () => {
    const onSelect = jest.fn();
    render(
      <ChoiceTile selected={false} onSelect={onSelect}>
        Барбер
      </ChoiceTile>
    );
    const tile = screen.getByRole('button', { name: 'Барбер' });
    fireEvent.click(tile);
    fireEvent.keyDown(tile, { key: 'Enter' });
    fireEvent.keyDown(tile, { key: ' ' });
    expect(onSelect).toHaveBeenCalledTimes(3);
  });

  it('disabled не викликає onSelect і знімає плитку з tab-порядку', () => {
    const onSelect = jest.fn();
    render(
      <ChoiceTile selected={false} onSelect={onSelect} disabled>
        Недоступно
      </ChoiceTile>
    );
    const tile = screen.getByRole('button', { name: 'Недоступно' });
    expect(tile).toHaveAttribute('tabIndex', '-1');
    expect(tile).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(tile);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('choiceTileClass повторює контракт для нативних кнопок', () => {
    expect(choiceTileClass(true)).toContain('bg-accent');
    expect(choiceTileClass(false)).toContain('bg-surface-raised');
    expect(choiceTileClass(false)).toContain('min-h-11');
  });
});
