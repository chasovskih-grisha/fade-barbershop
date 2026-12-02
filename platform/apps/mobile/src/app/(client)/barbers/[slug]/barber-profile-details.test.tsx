import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { BarberProfileFacts } from './barber-profile-facts';
import { BarberServices } from './barber-services';

describe('BarberProfileFacts', () => {
  it('shows experience and one chip per distinct specialty', () => {
    render(<BarberProfileFacts experience="7 років" specialties={['Fade', ' Fade ', 'Борода', '']} />);

    expect(screen.getByTestId('barber-experience').props.children).toBe('7 років');
    expect(screen.getAllByText('Fade')).toHaveLength(1);
    expect(screen.getByText('Борода')).toBeTruthy();
  });

  it('renders no block when the record has no facts', () => {
    render(<BarberProfileFacts />);
    expect(screen.queryByTestId('barber-facts')).toBeNull();
  });
});

describe('BarberServices', () => {
  const service = (id: string, name: string, price: number) => ({
    id,
    name,
    price,
    durationMinutes: 60,
    active: true,
  });

  it('lists a real price and admits an unknown one', () => {
    render(
      <BarberServices
        services={[service('s1', 'Стрижка', 250), service('s2', 'Гоління', 0)]}
        loading={false}
        failed={false}
      />
    );

    expect(screen.getByText('Стрижка')).toBeTruthy();
    expect(screen.getByText('250 ₴')).toBeTruthy();
    expect(screen.getByText('Ціна уточнюється')).toBeTruthy();
  });

  it('says the catalog is unavailable instead of showing an empty list', () => {
    render(<BarberServices services={[]} loading={false} failed />);
    expect(screen.getByText('Послуги тимчасово недоступні.')).toBeTruthy();
  });

  it('explains an empty published catalog', () => {
    render(<BarberServices services={[]} loading={false} failed={false} />);
    expect(screen.getByText(/Перелік послуг/)).toBeTruthy();
  });
});
