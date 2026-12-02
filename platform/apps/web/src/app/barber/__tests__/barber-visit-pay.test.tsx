'use client';

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import BarberPage from '../page';
import * as barberOnsite from '@/lib/api/barber-onsite';
import {
  STATUS_UNPAID,
  BARBER,
  flushMicrotasks,
  stubAuth,
  stubVisits,
  visit,
} from '../barber-visit-pay.fixture';

jest.mock('@/lib/api/barber-onsite', () => ({
  getBarberOnsiteStatus: jest.fn(),
  payBarberOnsite: jest.fn(),
}));

jest.mock('@/app/components/auth/AuthProvider', () => ({
  useAuth: jest.fn(),
}));

beforeEach(() => {
  jest.clearAllMocks();
  stubVisits([visit()]);
});

describe('сторінка барбера — список візитів і оплата на місці', () => {
  it('показує власні візити після завантаження', async () => {
    stubAuth(BARBER);
    render(<BarberPage />);
    await flushMicrotasks();

    await waitFor(() => screen.getByRole('button', { name: 'Оплатити на місці' }), {
      timeout: 2000,
    });
    expect(screen.getByRole('button', { name: 'Оплатити на місці' })).toBeInTheDocument();
  });

  it('відкриває діалог і показує статус оплати', async () => {
    stubAuth(BARBER);
    jest.spyOn(barberOnsite, 'getBarberOnsiteStatus').mockResolvedValue(STATUS_UNPAID);
    render(<BarberPage />);

    await waitFor(() => screen.getByRole('button', { name: 'Оплатити на місці' }));
    await userEvent.click(screen.getByRole('button', { name: 'Оплатити на місці' }));
    await flushMicrotasks();

    await waitFor(() => screen.getByText('Оплата на місці'));
    expect(screen.getByText('Сума до сплати')).toBeInTheDocument();
    expect(screen.getByText(/420/)).toBeInTheDocument();
    // Вузька поверхня барбера: депозит і фінальна ціна лишаються в адмінці.
    expect(screen.queryByText('Депозит')).toBeNull();
    expect(screen.queryByText('Фінальна ціна')).toBeNull();
  });

  it('помилка завантаження статусу показується в діалозі', async () => {
    stubAuth(BARBER);
    jest
      .spyOn(barberOnsite, 'getBarberOnsiteStatus')
      .mockRejectedValueOnce(new Error('Запит не вдався'));
    render(<BarberPage />);

    await waitFor(() => screen.getByRole('button', { name: 'Оплатити на місці' }));
    await userEvent.click(screen.getByRole('button', { name: 'Оплатити на місці' }));
    await flushMicrotasks();
    await waitFor(() => screen.getByText('Запит не вдався'));
  });

  it('неавторизований користувач не бачить сторінку барбера', () => {
    stubAuth(null);
    render(<BarberPage />);
    expect(screen.queryByRole('heading', { name: 'Мої візити' })).toBeNull();
  });

  it('не пропонує оплату на завершеному онлайн-візиті — її позначає адміністратор', async () => {
    stubAuth(BARBER);
    stubVisits([visit({ source: 'client_web', status: 'completed' })]);
    render(<BarberPage />);

    await waitFor(() => screen.getByText(/Стрижка/));
    expect(screen.queryByRole('button', { name: 'Оплатити на місці' })).toBeNull();
    expect(screen.getByText(/позначає адміністратор/)).toBeInTheDocument();
  });

  it('не пропонує оплату на walk-in до завершення послуги', async () => {
    stubAuth(BARBER);
    stubVisits([visit({ source: 'walk_in', status: 'confirmed' })]);
    render(<BarberPage />);

    await waitFor(() => screen.getByText(/Стрижка/));
    expect(screen.queryByRole('button', { name: 'Оплатити на місці' })).toBeNull();
  });
});
