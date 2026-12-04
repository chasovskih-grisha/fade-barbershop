import { fireEvent, render, screen } from '@testing-library/react';
import { BarbersClient } from '../BarbersClient';
import { filterStudiosByCode } from '../barbers-filter';

const barber = (id: string, name: string) => ({
  id,
  userId: `user-${id}`,
  slug: id,
  name,
  role: 'Барбер',
  active: true,
  photoUrl: null,
});

const studios = [
  { code: 'KYI-01', name: 'Fade Kyiv', city: 'Київ', barbers: [barber('alex', 'Олександр')] },
  { code: 'LVI-01', name: 'Fade Lviv', city: 'Львів', barbers: [barber('ivan', 'Іван')] },
];

jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: jest.fn(), push: jest.fn(), refresh: jest.fn() }),
}));

describe('filterStudiosByCode', () => {
  it('keeps only the chosen studio', () => {
    expect(filterStudiosByCode(studios, 'LVI-01').map((studio) => studio.code)).toEqual([
      'LVI-01',
    ]);
  });

  it('leaves the whole network on "all"', () => {
    expect(filterStudiosByCode(studios, 'all')).toHaveLength(2);
  });
});

describe('the directory studio filter', () => {
  it('shows one studio at a time and restores the network', () => {
    render(<BarbersClient studios={studios} />);

    fireEvent.click(screen.getByRole('button', { name: 'Fade Lviv' }));
    expect(screen.getByText('Іван')).toBeInTheDocument();
    expect(screen.queryByText('Олександр')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Усі студії' }));
    expect(screen.getByText('Іван')).toBeInTheDocument();
    expect(screen.getByText('Олександр')).toBeInTheDocument();
  });

  it('says which studio is chosen to a screen reader', () => {
    render(<BarbersClient studios={studios} />);

    expect(screen.getByRole('button', { name: 'Усі студії' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );

    fireEvent.click(screen.getByRole('button', { name: 'Fade Lviv' }));

    expect(screen.getByRole('button', { name: 'Fade Lviv' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(screen.getByRole('button', { name: 'Усі студії' })).toHaveAttribute(
      'aria-pressed',
      'false'
    );
  });
});
