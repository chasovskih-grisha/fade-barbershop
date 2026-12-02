import { render } from '@testing-library/react';
import { StudioGrid, studioGridClass } from '../location-grid';

// T-4829: одна студія займає рядок, дві й більше — дві колонки від `md`.
// На 320px завжди одна колонка: широкий брейкпойнт не вмикається сам.

describe('studioGridClass (T-4829)', () => {
  it('одна студія займає рядок і не ділиться на колонки', () => {
    const className = studioGridClass(1);
    expect(className).toContain('grid-cols-1');
    expect(className).not.toContain('md:grid-cols-2');
  });

  it('дві студії стають у дві колонки від md', () => {
    const className = studioGridClass(2);
    expect(className).toContain('grid-cols-1');
    expect(className).toContain('md:grid-cols-2');
  });
});

describe('StudioGrid (T-4829)', () => {
  it('список із двох студій отримує широку сітку', () => {
    const { container } = render(
      <StudioGrid count={2}>
        <li>перша</li>
        <li>друга</li>
      </StudioGrid>
    );
    const list = container.querySelector('ul');
    expect(list?.className).toContain('md:grid-cols-2');
    expect(list?.querySelectorAll('li')).toHaveLength(2);
  });

  it('список з однієї студії лишається в один стовпець', () => {
    const { container } = render(
      <StudioGrid count={1}>
        <li>єдина</li>
      </StudioGrid>
    );
    expect(container.querySelector('ul')?.className).not.toContain('md:grid-cols-2');
  });
});
