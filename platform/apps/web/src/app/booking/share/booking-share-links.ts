// T-053t: поширення запису. Чисті функції без DOM — компонент передає
// `window.location.origin`, а соцмережа відкривається власним deep-link'ом.

export type ShareChannel = 'telegram' | 'facebook' | 'viber';

/** Системний share-sheet браузера поза списком соцмереж. */
export type ShareSource = ShareChannel | 'native';

export const SHARE_CHANNELS: readonly { id: ShareChannel; label: string }[] = [
  { id: 'telegram', label: 'Telegram' },
  { id: 'facebook', label: 'Facebook' },
  { id: 'viber', label: 'Viber' },
];

const CAMPAIGN = 'booking_share';

/** Адреса флоу запису з UTM: кожен канал — окремий `utm_source`. */
export function bookingShareUrl(origin: string, channel: ShareSource): string {
  const url = new URL('/booking', origin);
  url.searchParams.set('utm_source', channel);
  url.searchParams.set('utm_medium', 'share');
  url.searchParams.set('utm_campaign', CAMPAIGN);
  return url.toString();
}

/** Deep-link соцмережі на вже побудовану адресу з підписом. */
export function channelShareUrl(channel: ShareChannel, url: string, text: string): string {
  const link = encodeURIComponent(url);
  const caption = encodeURIComponent(text);
  switch (channel) {
    case 'telegram':
      return `https://t.me/share/url?url=${link}&text=${caption}`;
    case 'facebook':
      return `https://www.facebook.com/sharer/sharer.php?u=${link}`;
    case 'viber':
      return `viber://forward?text=${caption}%20${link}`;
  }
}
