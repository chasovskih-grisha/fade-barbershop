import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { IndexHome } from './index-home';
import type { StartupSection } from '../lib/use-startup-data';
import type { LocationDto } from '../lib/api/locations';
import type { ServiceDto } from '../lib/api/catalog';

// T-4828b: поле звужує картки студій на головній, як на сайті (T-4828a).
// Промах — речення й «Показати всі студії», а не порожній каталог, і блок
// послуг лишається на місці. Тест рендерить справжній екран.

jest.mock('expo-router', () => ({ useRouter: () => ({ push: jest.fn() }) }));

const ready = <T,>(data: T): StartupSection<T> => ({ data, status: 'ready', stale: false });

const location = (spec: {
  code: string;
  name: string;
  address: string;
  street: string;
}): LocationDto => ({
  id: spec.code,
  code: spec.code,
  name: spec.name,
  address: spec.address,
  addressParts: { street: spec.street, building: '1', city: 'Київ' },
  lat: 0,
  lng: 0,
  phone: null,
  email: null,
  active: true,
  hours: [],
  chairs: [],
  channels: [],
  photos: [],
  logo: null,
});

const locations = [
  location({ code: 'clt-01', name: 'FADE Центр', address: 'Тепла, 5', street: 'Тепла' }),
  location({
    code: 'lviv-01',
    name: 'FADE Львів',
    address: 'Городоцька, 12',
    street: 'Городоцька',
  }),
];

const services: ServiceDto[] = [
  { id: 'cut', name: 'Стрижка', price: 400, durationMinutes: 45, active: true },
];

const renderHome = () =>
  render(<IndexHome stale={false} locations={ready(locations)} services={ready(services)} />);

describe('IndexHome — пошук студії (T-4828b)', () => {
  it('звужує картки до збігу за вулицею і не чіпає послуги', () => {
    renderHome();

    fireEvent.changeText(screen.getByTestId('location-name-field'), 'городоцька');

    expect(screen.getByTestId('location-card-lviv-01')).toBeTruthy();
    expect(screen.queryByTestId('location-card-clt-01')).toBeNull();
    expect(screen.getByText('Стрижка')).toBeTruthy();
  });

  it('збіг за назвою знаходить студію незалежно від регістру', () => {
    renderHome();

    fireEvent.changeText(screen.getByTestId('location-name-field'), '  FADE ЦЕНТР  ');

    expect(screen.getByTestId('location-card-clt-01')).toBeTruthy();
  });

  it('промах — речення з контролем, а не «Студій поки немає»', () => {
    renderHome();

    fireEvent.changeText(screen.getByTestId('location-name-field'), 'Одеса');

    expect(screen.getByTestId('location-no-match')).toBeTruthy();
    expect(screen.queryByTestId('locations-empty')).toBeNull();
    expect(screen.getByText('Показати всі студії')).toBeTruthy();
  });

  it('очищене поле повертає всі студії', () => {
    renderHome();
    const field = screen.getByTestId('location-name-field');

    fireEvent.changeText(field, 'Одеса');
    expect(screen.getByTestId('location-no-match')).toBeTruthy();

    fireEvent.press(screen.getByTestId('location-clear-search'));

    expect(screen.getByTestId('location-card-clt-01')).toBeTruthy();
    expect(screen.getByTestId('location-card-lviv-01')).toBeTruthy();
    expect(screen.queryByTestId('location-no-match')).toBeNull();
  });
});
