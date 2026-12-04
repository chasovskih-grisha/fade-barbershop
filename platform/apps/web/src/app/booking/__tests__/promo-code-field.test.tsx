// Специфікація поля «Промокод» (DSC-WEB-01…03, T-090c): валідація після паузи
// показує текст сервера; недійсний код не блокує запис; порожнє поле — без API.
import { act, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { useState } from 'react';
import PromoCodeField from '../steps/PromoCodeField';
import { validatePromoCode } from '../bookingApi';

jest.mock('../bookingApi', () => ({ validatePromoCode: jest.fn() }));

const mockedValidate = validatePromoCode as jest.MockedFunction<typeof validatePromoCode>;

function Harness({ serviceId }: { serviceId?: string }) {
  const [code, setCode] = useState('');
  return <PromoCodeField value={code} onChange={setCode} {...(serviceId ? { serviceId } : {})} />;
}

async function typeAndFlush(value: string) {
  fireEvent.change(screen.getByLabelText('Промокод'), { target: { value } });
  await act(async () => {
    jest.advanceTimersByTime(400);
  });
}

describe('PromoCodeField', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockedValidate.mockReset();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('валідовує код після паузи і показує повідомлення сервера', async () => {
    mockedValidate.mockResolvedValue({
      code: 'SUMMER25',
      valid: true,
      message: 'Промокод SUMMER25 — знижка 25%',
    });
    render(<Harness serviceId="svc-1" />);

    await typeAndFlush('summer 25');

    expect(mockedValidate).toHaveBeenCalledWith('summer 25', '', 'svc-1');
    expect(screen.getByText('Промокод SUMMER25 — знижка 25%')).toHaveClass('text-semantic-success');
  });

  it('недійсний код показує текст помилки, не блокуючи запис', async () => {
    mockedValidate.mockResolvedValue({
      code: 'OLD',
      valid: false,
      message: 'Термін дії закінчився',
    });
    render(<Harness />);

    await typeAndFlush('OLD');

    expect(screen.getByRole('alert')).toHaveTextContent('Термін дії закінчився');
  });

  it('порожнє поле не викликає API і прибирає повідомлення', async () => {
    mockedValidate.mockResolvedValue({ code: 'X', valid: true, message: 'Код дійсний' });
    render(<Harness />);

    await typeAndFlush('X');
    await typeAndFlush('');

    expect(mockedValidate).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('Код дійсний')).not.toBeInTheDocument();
  });
});
