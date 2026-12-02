import { createElement as mockCreateElement } from 'react';
import { render, screen } from '@testing-library/react';
import { BarberCard } from '../BarberCard';

// T-4859: картка має одне місце призначення (профіль) і каже про нього
// екранному читачеві; жодних бейджів чи «вільних вікон» вона не обіцяє.

jest.mock('next/link', () => ({
  __esModule: true,
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

jest.mock('next/image', () => ({
  __esModule: true,
  default: (props: Record<string, unknown>) =>
    mockCreateElement('img', { alt: String(props.alt), src: String(props.src) }),
}));

jest.mock(
  '@fade/ui',
  () => ({
    __esModule: true,
    Card: ({ children, className }: { children: React.ReactNode; className?: string }) =>
      mockCreateElement('div', { className }, children),
  }),
  { virtual: true }
);

const base = { id: 'barber-1', slug: 'alex', name: 'Олександр' };

describe('BarberCard — посилання й підпис (T-4859)', () => {
  it('names the whole card after the person (T-4870a)', () => {
    render(<BarberCard {...base} role="Барбер" experience="3 роки" />);
    expect(screen.getByRole('link', { name: 'Олександр' })).toHaveAttribute(
      'href',
      '/barbers/alex'
    );
  });

  it('claims no free window, no rank and no brand subtitle', () => {
    const { container } = render(<BarberCard {...base} role="Барбер" experience="3 роки" />);
    expect(container.textContent).not.toContain('Вільні вікна сьогодні');
    expect(container.textContent).not.toContain('Експерт Fade');
    expect(container.textContent).not.toContain('Fade Atelier');
    expect(container.textContent).toContain('Барбер • 3 роки');
    expect(screen.getByRole('link').getAttribute('href')).toBe('/barbers/alex');
  });

  it('names one destination in the footer: the profile (T-4859)', () => {
    const { container } = render(<BarberCard {...base} role="Барбер" experience="3 роки" />);

    expect(container.textContent).not.toContain('Вільні вікна');
    expect(container.textContent).not.toContain('Портфоліо майстра');
    expect(container.textContent).not.toContain('Вибрати майстра');
    expect(container.textContent).toContain('Профіль майстра');

    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute('href', '/barbers/alex');
    expect(links[0]).toHaveAttribute('aria-label', 'Олександр');
  });

  it('tells a screen reader where the card goes (T-4859)', () => {
    render(<BarberCard {...base} role="Барбер" />);

    const link = screen.getByRole('link', { name: 'Олександр' });
    const describedBy = link.getAttribute('aria-describedby');
    expect(describedBy).toBeTruthy();
    expect(document.getElementById(describedBy ?? '')?.textContent).toContain('Профіль майстра');
  });

  it('names the portfolio thumbnail after the person', () => {
    render(<BarberCard {...base} portfolioThumbUrl="/work/alex.jpg" />);

    expect(screen.getByAltText('Робота Олександр')).toHaveAttribute('src', '/work/alex.jpg');
  });
});
