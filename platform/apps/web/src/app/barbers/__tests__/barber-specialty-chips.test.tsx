import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BarbersClient } from '../BarbersClient';
import type { StudioRoster } from '@/lib/api/studio-directory';

// T-4853a: набір чипів — «Усі» плюс різні спеціалізації завантажених майстрів.
// Кожен чип — кнопка, натиснутий один, сітка показує лише відповідні картки.
const studios: StudioRoster[] = [
  {
    code: 'KYI-01',
    name: 'Fade Kyiv',
    city: 'Київ',
    barbers: [
      {
        id: 'b1',
        userId: 'u1',
        slug: 'alex',
        name: 'Олександр',
        role: 'Барбер',
        active: true,
        photoUrl: null,
        specialties: ['Fade'],
      },
      {
        id: 'b2',
        userId: 'u2',
        slug: 'ivan',
        name: 'Іван',
        role: 'Барбер',
        active: true,
        photoUrl: null,
        specialties: ['Борода'],
      },
    ],
  },
];

jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: jest.fn(), push: jest.fn(), refresh: jest.fn() }),
}));

describe('Чипи спеціалізацій у довіднику (T-4853a)', () => {
  it('shows «Усі» plus one button per distinct specialty and no rank labels', () => {
    render(<BarbersClient studios={studios} />);
    const chips = screen.getAllByRole('button', { name: /^(Усі \(2\)|Fade|Борода)$/ });
    expect(chips.map((chip) => chip.textContent)).toEqual(['Усі (2)', 'Fade', 'Борода']);
    expect(chips[0]).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByText(/Топ-барбери/)).toBeNull();
  });

  it('a specialty chip leaves only the barbers who have it', async () => {
    const user = userEvent.setup();
    render(<BarbersClient studios={studios} />);
    await user.click(screen.getByRole('button', { name: 'Борода' }));
    expect(screen.getByRole('link', { name: 'Іван' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Олександр' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Борода' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('«Усі» restores the full list', async () => {
    const user = userEvent.setup();
    render(<BarbersClient studios={studios} />);
    await user.click(screen.getByRole('button', { name: 'Fade' }));
    expect(screen.queryByRole('link', { name: 'Іван' })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Усі (2)' }));
    expect(screen.getByRole('link', { name: 'Іван' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Олександр' })).toBeInTheDocument();
  });

  it('a list without specialties offers only «Усі»', () => {
    const plain: StudioRoster[] = [
      {
        code: 'KYI-01',
        name: 'Fade Kyiv',
        city: 'Київ',
        barbers: [
          {
            id: 'b1',
            userId: 'u1',
            slug: 'alex',
            name: 'Олександр',
            role: 'Барбер',
            active: true,
            photoUrl: null,
          },
        ],
      },
    ];
    render(<BarbersClient studios={plain} />);
    expect(screen.getAllByRole('button', { name: /^Усі/ })).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Усі (1)' })).toBeInTheDocument();
  });
});
