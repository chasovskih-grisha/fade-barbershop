// T-053t: посилання на флоу запису несуть UTM-джерело каналу, а соцмережі
// відкриваються своїм deep-link'ом на ту саму адресу.
import { SHARE_CHANNELS, bookingShareUrl, channelShareUrl } from '../booking-share-links';

describe('bookingShareUrl', () => {
  it('будує адресу запису з utm-джерелом каналу', () => {
    const url = new URL(bookingShareUrl('https://fade.com.ua', 'telegram'));

    expect(url.pathname).toBe('/booking');
    expect(url.searchParams.get('utm_source')).toBe('telegram');
    expect(url.searchParams.get('utm_medium')).toBe('share');
    expect(url.searchParams.get('utm_campaign')).toBe('booking_share');
  });

  it('розрізняє канали одним параметром utm_source', () => {
    const telegram = bookingShareUrl('https://fade.com.ua', 'telegram');
    const native = bookingShareUrl('https://fade.com.ua', 'native');

    expect(telegram).not.toBe(native);
    expect(new URL(native).searchParams.get('utm_source')).toBe('native');
  });
});

describe('channelShareUrl', () => {
  const url = 'https://fade.com.ua/booking?utm_source=telegram';
  const text = 'Запишіться у Fade';

  it('кодує адресу й підпис у deep-link Telegram', () => {
    const link = channelShareUrl('telegram', url, text);

    expect(link).toContain('https://t.me/share/url?');
    expect(link).toContain(encodeURIComponent(url));
    expect(link).toContain(encodeURIComponent(text));
  });

  it('передає адресу у Facebook sharer', () => {
    expect(channelShareUrl('facebook', url, text)).toBe(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`
    );
  });

  it('відкриває Viber із підписом і адресою', () => {
    expect(channelShareUrl('viber', url, text)).toContain('viber://forward?text=');
  });
});

describe('SHARE_CHANNELS', () => {
  it('містить Telegram, Facebook і Viber', () => {
    expect(SHARE_CHANNELS.map((channel) => channel.id)).toEqual(['telegram', 'facebook', 'viber']);
  });
});
