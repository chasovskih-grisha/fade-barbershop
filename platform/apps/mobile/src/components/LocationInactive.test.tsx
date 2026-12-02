import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { LocationInactive } from './LocationInactive';

// T-4839b: вимкнена студія пояснює стан і веде на список; запису тут немає.

describe('LocationInactive (T-4839b)', () => {
  it('names the studio and says it is not taking bookings', () => {
    render(<LocationInactive name="FADE Lviv" onBack={jest.fn()} />);

    expect(screen.getByTestId('studio-name').props.children).toBe('FADE Lviv');
    expect(screen.getByTestId('inactive-studio-title').props.children).toBe(
      'Ця локація тимчасово не приймає записів'
    );
    expect(screen.getByTestId('inactive-studio-copy')).toBeTruthy();
  });

  it('returns to the studio list from the only control', () => {
    const onBack = jest.fn();
    render(<LocationInactive name="FADE Lviv" onBack={onBack} />);

    fireEvent.press(screen.getByTestId('inactive-studio-back'));

    expect(onBack).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('Записатися')).toBeNull();
  });
});
