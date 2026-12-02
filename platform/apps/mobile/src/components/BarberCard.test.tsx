import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { BarberCard } from './BarberCard';

// T-4851b: картка каже лише те, що є в payload. Запис без спеціалізацій не
// має чипів і не вигадує років; один запис із однією спеціалізацією показує
// рівно один чип.

describe('BarberCard (T-4851b)', () => {
  it('renders only the name for a bare payload', () => {
    const { getByText, queryByTestId, toJSON } = render(
      <BarberCard barber={{ id: 'alex', name: 'Олександр' }} onPress={jest.fn()} />
    );

    expect(getByText('Олександр')).toBeTruthy();
    expect(queryByTestId('barber-chip-Fade')).toBeNull();
    const serialized = JSON.stringify(toJSON());
    expect(serialized).not.toContain('Вільні вікна');
    expect(serialized).not.toContain('Експерт');
    expect(serialized).not.toContain('років досвіду');
  });

  it('renders one chip when the payload carries one specialty', () => {
    const { getByTestId, queryAllByTestId } = render(
      <BarberCard
        barber={{ id: 'maksym', name: 'Максим', specialties: ['Fade'] }}
        onPress={jest.fn()}
      />
    );

    expect(getByTestId('barber-chip-Fade')).toBeTruthy();
    expect(queryAllByTestId(/^barber-chip-/)).toHaveLength(1);
  });

  it('opens the barber screen when pressed', () => {
    const onPress = jest.fn();
    const { getByTestId } = render(
      <BarberCard barber={{ id: 'alex', name: 'Олександр' }} onPress={onPress} />
    );

    fireEvent.press(getByTestId('barber-card-alex'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

// T-4852b: студія на картці — посилання на сторінку студії, а не частина
// натиску на профіль.
describe('BarberCard studio link', () => {
  it('opens the studio when its name is pressed', () => {
    const onPress = jest.fn();
    const onOpenStudio = jest.fn();
    const { getByTestId, getByText } = render(
      <BarberCard
        barber={{ id: 'alex', name: 'Олександр', locationName: 'Fade Поділ' }}
        studioCode="POD-01"
        onOpenStudio={onOpenStudio}
        onPress={onPress}
      />
    );

    expect(getByText('Fade Поділ')).toBeTruthy();
    fireEvent.press(getByTestId('barber-studio-POD-01'));

    expect(onOpenStudio).toHaveBeenCalledWith('POD-01');
    expect(onPress).not.toHaveBeenCalled();
  });

  it('keeps the studio name plain when no studio code is known', () => {
    const { getByText, queryByTestId } = render(
      <BarberCard
        barber={{ id: 'alex', name: 'Олександр', locationName: 'Fade Поділ' }}
        onPress={jest.fn()}
      />
    );

    expect(getByText('Fade Поділ')).toBeTruthy();
    expect(queryByTestId(/^barber-studio-/)).toBeNull();
  });
});

// T-4870b: імʼя картки називає людину, і студію, коли вона показана.
describe('BarberCard accessible name (T-4870b)', () => {
  it('names the person alone when no studio is shown', () => {
    const { getByLabelText } = render(
      <BarberCard barber={{ id: 'alex', name: 'Олександр' }} onPress={jest.fn()} />
    );

    expect(getByLabelText('Олександр')).toBeTruthy();
  });

  it('names the person and the studio when the studio is shown', () => {
    const { getByLabelText, getByText } = render(
      <BarberCard
        barber={{ id: 'alex', name: 'Олександр', locationName: 'Fade Поділ' }}
        onPress={jest.fn()}
      />
    );

    expect(getByLabelText('Олександр, Fade Поділ')).toBeTruthy();
    expect(getByText('Олександр')).toBeTruthy();
  });
});
