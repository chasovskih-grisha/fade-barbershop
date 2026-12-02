import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import AccountPage from '../page';

jest.mock('../../components/auth/AuthProvider', () => ({
  useAuth: () => ({
    user: { id: 'usr_1', name: 'Олександр', phone: '+380991234567', preferences: [] },
    token: 'test-token',
    refreshUser: jest.fn(),
    logout: jest.fn(),
  }),
}));

const json = (body: unknown) => ({ ok: true, json: async () => body });

describe('AccountPage usual chair (T-4725b)', () => {
  beforeEach(() => {
    global.fetch = jest.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('/api/account/usual-chair')) {
        return json({
          choice: { locationId: null, barberId: null },
          options: {
            locations: [{ id: 'loc_1', name: 'Поділ' }],
            barbers: [{ id: 'bar_1', name: 'Ігор' }],
          },
        });
      }
      return json({ photos: [], generations: [], remainingToday: 3 });
    }) as unknown as typeof fetch;
  });

  afterEach(() => jest.clearAllMocks());

  it('shows the usual chair fields and keeps the saved pair empty', async () => {
    render(<AccountPage />);

    expect(
      await screen.findByRole('heading', { name: 'Звична локація і барбер' })
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Звична локація')).toHaveValue('');
    expect(screen.getAllByRole('option', { name: 'Не обрано' }).length).toBeGreaterThan(0);
  });
});
