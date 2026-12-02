import { Platform, Share } from 'react-native';
import { barberProfileUrl, shareBarberProfile } from './share';

/** Підміна платформи на час одного тесту; повертає відновлення. */
function setPlatform(os: 'ios' | 'android') {
  const original = Platform.OS;
  Object.defineProperty(Platform, 'OS', { get: () => os, configurable: true });
  return () => Object.defineProperty(Platform, 'OS', { get: () => original, configurable: true });
}

describe('shareBarberProfile (T-4862b)', () => {
  afterEach(() => jest.restoreAllMocks());

  it('будує абсолютну адресу публічного профілю', () => {
    expect(barberProfileUrl('taras')).toBe('https://fade.com.ua/barbers/taras');
  });

  it('кодує slug, щоб адреса лишалася одного сегмента', () => {
    expect(barberProfileUrl('a b')).toBe('https://fade.com.ua/barbers/a%20b');
  });

  it('на Android передає назву й адресу в тексті', async () => {
    const restore = setPlatform('android');
    const share = jest.spyOn(Share, 'share').mockResolvedValue({ action: 'sharedAction' } as never);

    try {
      await shareBarberProfile('Тарас', 'taras');

      expect(share).toHaveBeenCalledWith({
        title: 'Тарас',
        message: 'Тарас — Fade\nhttps://fade.com.ua/barbers/taras',
      });
    } finally {
      restore();
    }
  });

  it('на iOS віддає адресу окремим полем, щоб вона не задвоювалася в тексті', async () => {
    const restore = setPlatform('ios');
    const share = jest.spyOn(Share, 'share').mockResolvedValue({ action: 'sharedAction' } as never);

    try {
      await shareBarberProfile('Тарас', 'taras');

      expect(share).toHaveBeenCalledWith({
        title: 'Тарас',
        url: 'https://fade.com.ua/barbers/taras',
      });
    } finally {
      restore();
    }
  });
});
