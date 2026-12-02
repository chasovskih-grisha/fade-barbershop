import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ShareBarberButton } from '@/app/components/ShareBarberButton';

const barber = { id: 'barber-1', name: 'Тарас Шевченко', slug: 'taras-shevchenko' };

const expectedUrl = () => new URL('/barbers/taras-shevchenko', window.location.origin).toString();

async function clickShare() {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Поділитися' }));
  });
}

function mockClipboard(writeText: jest.Mock) {
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
}

describe('ShareBarberButton (T-4862a)', () => {
  afterEach(() => {
    jest.useRealTimers();
    Object.defineProperty(navigator, 'share', { value: undefined, configurable: true });
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true });
  });

  it('копіює абсолютну адресу профілю майстра', async () => {
    const writeText = jest.fn().mockResolvedValue(undefined);
    mockClipboard(writeText);
    render(<ShareBarberButton barber={barber} />);

    await clickShare();

    expect(writeText).toHaveBeenCalledWith(expectedUrl());
  });

  it('підтверджує копіювання текстом', async () => {
    mockClipboard(jest.fn().mockResolvedValue(undefined));
    render(<ShareBarberButton barber={barber} />);

    await clickShare();

    expect(await screen.findByRole('status')).toHaveTextContent('Посилання скопійовано');
  });

  it('каже про невдачу, коли буфер обміну відмовив', async () => {
    mockClipboard(jest.fn().mockRejectedValue(new Error('denied')));
    render(<ShareBarberButton barber={barber} />);

    await clickShare();

    const status = await screen.findByRole('status');
    expect(status).toHaveTextContent('Не вдалося скопіювати');
    expect(status).not.toHaveTextContent('скопійовано');
  });

  it('перезапускає підказку, коли гість копіює посилання ще раз', async () => {
    jest.useFakeTimers();
    mockClipboard(jest.fn().mockResolvedValue(undefined));
    render(<ShareBarberButton barber={barber} />);

    await clickShare();
    expect(screen.getByRole('status')).toHaveTextContent('Посилання скопійовано');

    act(() => jest.advanceTimersByTime(3000));
    await clickShare();
    act(() => jest.advanceTimersByTime(2000));

    // 5 с після першого копіювання, але лише 2 с після другого.
    expect(screen.getByRole('status')).toHaveTextContent('Посилання скопійовано');

    act(() => jest.advanceTimersByTime(2500));
    expect(screen.getByRole('status')).toHaveTextContent('');
  });

  it('використовує системне вікно поширення, коли воно є', async () => {
    const share = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', { value: share, configurable: true });
    const writeText = jest.fn();
    mockClipboard(writeText);
    render(<ShareBarberButton barber={barber} />);

    await clickShare();

    expect(share).toHaveBeenCalledWith({ title: 'Тарас Шевченко', url: expectedUrl() });
    expect(writeText).not.toHaveBeenCalled();
  });

  it('копіює посилання, коли системне вікно є, але не спрацювало', async () => {
    Object.defineProperty(navigator, 'share', {
      value: jest.fn().mockRejectedValue(new Error('no target')),
      configurable: true,
    });
    const writeText = jest.fn().mockResolvedValue(undefined);
    mockClipboard(writeText);
    render(<ShareBarberButton barber={barber} />);

    await clickShare();

    expect(writeText).toHaveBeenCalledWith(expectedUrl());
    expect(await screen.findByRole('status')).toHaveTextContent('Посилання скопійовано');
  });

  it('каже про невдачу, коли не спрацювали ні вікно, ні буфер', async () => {
    Object.defineProperty(navigator, 'share', {
      value: jest.fn().mockRejectedValue(new Error('no target')),
      configurable: true,
    });
    mockClipboard(jest.fn().mockRejectedValue(new Error('denied')));
    render(<ShareBarberButton barber={barber} />);

    await clickShare();

    const status = await screen.findByRole('status');
    expect(status).toHaveTextContent('Не вдалося скопіювати');
    expect(status).not.toHaveTextContent('скопійовано');
  });

  it('мовчить, коли гість закрив системне вікно поширення', async () => {
    const abort = Object.assign(new Error('cancelled'), { name: 'AbortError' });
    Object.defineProperty(navigator, 'share', {
      value: jest.fn().mockRejectedValue(abort),
      configurable: true,
    });
    render(<ShareBarberButton barber={barber} />);

    await clickShare();

    expect(screen.getByRole('status')).toHaveTextContent('');
  });
});
