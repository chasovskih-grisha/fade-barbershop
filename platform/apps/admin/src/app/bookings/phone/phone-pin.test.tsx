// T-4713b: пін читання вголос на телефонному записі. Тест фіксує, що факти
// зʼявляються лише після реального вибору, що порожній вибір — не факт і що
// «Змінити клієнта» веде назад, а не створює візит.
import { fireEvent, render, screen } from '@testing-library/react';
import { PhonePin } from './PhonePin';
import { dayLabel, timeRange, whenFact } from './phone-pin';

const TODAY = new Date('2026-11-30T09:00:00');
const SLOT = { start: '2026-11-30T14:00:00', end: '2026-11-30T14:30:00' };

describe('PhonePin', () => {
  it('показує лише клієнта, поки жоден селект не обрано', () => {
    render(<PhonePin phone="+380 67 000 00 00" onChangeClient={jest.fn()} />);

    expect(screen.getByRole('region', { name: 'Запис для клієнта' })).toBeInTheDocument();
    expect(screen.getByText('+380 67 000 00 00')).toBeInTheDocument();
    expect(screen.queryByText('Змінити локацію')).not.toBeInTheDocument();
    expect(screen.queryByText('Змінити барбера')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('');
  });

  it('показує локацію, барбера й час після повного вибору', () => {
    render(
      <PhonePin
        phone="+380 67 000 00 00"
        locationName="Поділ"
        barberName="Тарас"
        when={whenFact('2026-11-30', SLOT, TODAY) ?? undefined}
        onChangeClient={jest.fn()}
      />
    );

    expect(screen.getByText('Поділ')).toBeInTheDocument();
    expect(screen.getByText('Тарас')).toBeInTheDocument();
    expect(screen.getByText('сьогодні 14:00–14:30')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Обрано 14:00–14:30');
  });

  it('не показує час, коли слот скинуто', () => {
    render(
      <PhonePin
        phone="+380 67 000 00 00"
        locationName="Поділ"
        barberName="Тарас"
        when={whenFact('2026-11-30', null, TODAY) ?? undefined}
        onChangeClient={jest.fn()}
      />
    );

    expect(screen.queryByText(/14:00/)).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('');
  });

  it('«Змінити клієнта» кличе повернення на крок телефону', () => {
    const onChangeClient = jest.fn();
    render(<PhonePin phone="+380 67 000 00 00" onChangeClient={onChangeClient} />);

    fireEvent.click(screen.getByRole('button', { name: 'Змінити клієнта, +380 67 000 00 00' }));
    expect(onChangeClient).toHaveBeenCalledTimes(1);
  });
});

describe('phone-pin факти', () => {
  it('форматує діапазон часу', () => {
    expect(timeRange(SLOT.start, SLOT.end)).toBe('14:00–14:30');
  });

  it('називає сьогодні і завтра', () => {
    expect(dayLabel('2026-11-30', TODAY)).toBe('сьогодні');
    expect(dayLabel('2026-12-01', TODAY)).toBe('завтра');
    expect(dayLabel('2026-12-03', TODAY)).toBe('03.12');
  });

  it('без слота факту «коли» немає', () => {
    expect(whenFact('2026-11-30', null, TODAY)).toBeNull();
    expect(whenFact('', SLOT, TODAY)).toBeNull();
  });
});
