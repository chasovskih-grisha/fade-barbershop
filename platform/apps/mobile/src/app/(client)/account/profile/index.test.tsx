// T-4728b: профіль застосунку малюється темою (`@fade/design-tokens`), а не
// сирими кольорами. Тест тримає обидві межі: екран рендериться зі своїми
// блоками і файл не містить hex-літералів та `accent.blue` як заливки.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render, waitFor } from '@testing-library/react-native';
import { tokens } from '@fade/design-tokens';
import { ProfileScreen } from './index';
import { getProfile } from '@/lib/api/identity';
import { fetchLocations } from '@/lib/api/locations';
import { fetchBarbers } from '@/lib/api/barbers';

jest.mock('@/lib/api/identity', () => ({
  getProfile: jest.fn(),
  updateProfileUsualChair: jest.fn(),
}));

jest.mock('@/lib/api/locations', () => ({ fetchLocations: jest.fn() }));

jest.mock('@/lib/api/barbers', () => ({
  fetchBarbers: jest.fn(),
  listedBarbers: (rows: unknown[]) => rows,
}));

jest.mock('@/lib/notifications', () => ({
  usePush: () => ({
    token: 'ExponentPushToken[test]',
    permission: null,
    allowed: false,
    register: jest.fn(),
    revoke: jest.fn(),
    error: null,
  }),
}));

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));

jest.mock('@/lib/api/client-sessions', () => ({
  getClientSessions: jest.fn().mockResolvedValue([]),
}));

const PROFILE = {
  id: 'client-1',
  phone: '+380671112233',
  name: 'Олена',
  role: 'client',
  birthday: { day: 3, month: 5 },
  preferences: [],
  usualChair: { locationId: 'loc-podil', barberId: null },
};

beforeEach(() => {
  (getProfile as jest.Mock).mockResolvedValue(PROFILE);
  (fetchLocations as jest.Mock).mockResolvedValue([
    { id: 'loc-podil', code: 'PODIL', name: 'Поділ', active: true },
    { id: 'loc-lviv', code: 'LVIV', name: 'Львів', active: false },
  ]);
  (fetchBarbers as jest.Mock).mockResolvedValue([{ id: 'barber-1', name: 'Ігор' }]);
});


describe('ProfileScreen — тема (T-4728)', () => {
  it('показує заголовок і блок сповіщень', () => {
    const { getByText } = render(<ProfileScreen />);
    expect(getByText('Профіль')).toBeTruthy();
    expect(getByText('Сповіщення')).toBeTruthy();
  });

  it('фон екрана береться з токена теми', () => {
    const { getByTestId } = render(<ProfileScreen />);
    const flattened = [getByTestId('profile-screen').props.style].flat(3);
    expect(flattened).toContainEqual(
      expect.objectContaining({ backgroundColor: tokens.color.surface.base.value })
    );
  });

  it('файли профілю не містять hex-літералів', () => {
    for (const file of ['index.tsx', 'profile-styles.ts']) {
      const source = readFileSync(join(__dirname, file), 'utf8');
      expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    }
  });

  it('жоден контрол не використовує accent.blue як заливку', () => {
    const source = readFileSync(join(__dirname, 'profile-styles.ts'), 'utf8');
    expect(source).not.toMatch(/backgroundColor:\s*COLOR\.accent\.blue/);
  });
});

// T-4870: картка звичного місця стоїть на профілі, і кожен контрол екрана
// має назву для читача екрана — не саму лише іконку чи колір.
describe('ProfileScreen — назви контролів (T-4870)', () => {
  it('стоїть на профілі і показує збережений вибір із сайту', async () => {
    const { getByText, getByTestId, queryByTestId } = render(<ProfileScreen />);

    expect(getByText('Звична локація і барбер')).toBeTruthy();
    await waitFor(() =>
      expect(getByTestId('usual-location-loc-podil').props.accessibilityState?.selected).toBe(true)
    );
    expect(queryByTestId('usual-location-lviv')).toBeNull();
  });

  it('називає контроли профілю, а не лише малює їх', async () => {
    const { getByLabelText, getByTestId } = render(<ProfileScreen />);

    await waitFor(() => expect(getByTestId('usual-location-none')).toBeTruthy());
    for (const label of [
      'Зберегти дату',
      'Зберегти нотатку',
      'Змінити номер',
      'Зберегти налаштування сповіщень',
      'Зберегти звичне місце',
    ]) {
      expect(getByLabelText(label)).toBeTruthy();
    }
  });
});

// T-4729c: профіль застосунку не копіює порожні картки сайту — заглушки
// «Мої відгуки», «Лояльність», «Реферали» і «Сертифікати» тут відсутні.
describe('ProfileScreen — без порожніх карток (T-4729)', () => {
  it('не має заглушок відгуків, лояльності, рефералів і сертифікатів', () => {
    const { queryByText } = render(<ProfileScreen />);
    for (const title of ['Мої відгуки', 'Лояльність', 'Реферали', 'Мої сертифікати']) {
      expect(queryByText(title)).toBeNull();
    }
  });
});
