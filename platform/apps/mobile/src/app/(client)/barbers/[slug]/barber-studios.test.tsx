import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { BarberStudios } from './barber-studios';
import type { StudioRoster } from '../../../../lib/api/studio-roster';

const studio = (code: string, name: string, city: string | null): StudioRoster => ({
  code,
  name,
  city,
  barbers: [],
});

describe('BarberStudios (T-4861b)', () => {
  it('lists every studio the barber works in with its city', () => {
    render(
      <BarberStudios
        studios={[studio('clt-01', 'FADE Central', 'Київ'), studio('lviv', 'FADE Lviv', 'Львів')]}
        onOpen={jest.fn()}
      />
    );

    expect(screen.getByText('Студії')).toBeTruthy();
    expect(screen.getByText('FADE Central')).toBeTruthy();
    expect(screen.getByText('Київ')).toBeTruthy();
    expect(screen.getByText('FADE Lviv')).toBeTruthy();
    expect(screen.getByText('Львів')).toBeTruthy();
  });

  it('opens the studio by location code, not by barber id', () => {
    const onOpen = jest.fn();
    render(<BarberStudios studios={[studio('clt-01', 'FADE Central', null)]} onOpen={onOpen} />);

    fireEvent.press(screen.getByTestId('barber-studio-clt-01'));

    expect(onOpen).toHaveBeenCalledWith('clt-01');
  });

  it('omits the section when the barber has no assignment', () => {
    render(<BarberStudios studios={[]} onOpen={jest.fn()} />);

    expect(screen.queryByText('Студії')).toBeNull();
  });
});
