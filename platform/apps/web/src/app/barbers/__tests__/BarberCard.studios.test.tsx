import { createElement as mockCreateElement } from 'react';
import { render, screen } from '@testing-library/react';
import { BarberCard } from '../BarberCard';

// T-4852a продовжений: студії людини — посилання на сторінки студій, а сама
// картка й далі веде в профіль.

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

describe('BarberCard — студії як посилання (T-4852a продовжений)', () => {
  it('links every studio the person works in', () => {
    render(
      <BarberCard
        {...base}
        studios={[
          { code: 'KYI-01', name: 'Fade Kyiv' },
          { code: 'LVI-01', name: 'Fade Lviv' },
        ]}
      />
    );

    expect(screen.getByRole('link', { name: 'Fade Kyiv' })).toHaveAttribute(
      'href',
      '/locations/KYI-01'
    );
    expect(screen.getByRole('link', { name: 'Fade Lviv' })).toHaveAttribute(
      'href',
      '/locations/LVI-01'
    );
  });

  it('does not repeat a studio the group heading already names', () => {
    render(<BarberCard {...base} studios={[{ code: 'KYI-01', name: 'Fade Kyiv' }]} />);

    expect(screen.queryByRole('link', { name: 'Fade Kyiv' })).toBeNull();
  });

  it('still sends the card itself to the profile', () => {
    render(
      <BarberCard
        {...base}
        studios={[
          { code: 'KYI-01', name: 'Fade Kyiv' },
          { code: 'LVI-01', name: 'Fade Lviv' },
        ]}
      />
    );

    expect(screen.getByRole('link', { name: 'Олександр' })).toHaveAttribute(
      'href',
      '/barbers/alex'
    );
  });
});
