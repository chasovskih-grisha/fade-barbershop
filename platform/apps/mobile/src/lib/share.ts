import { Platform, Share } from 'react-native';

// Адреса — публічна сторінка сайту, тож посилання відкривається в будь-якого
// отримувача, навіть якщо в нього немає застосунку.
const SITE_URL = process.env.EXPO_PUBLIC_SITE_URL ?? 'https://fade.com.ua';

function siteUrl(path: string): string {
  return `${SITE_URL.replace(/\/$/, '')}${path}`;
}

export function barberProfileUrl(slug: string): string {
  return siteUrl(`/barbers/${encodeURIComponent(slug)}`);
}

export function locationShareUrl(code: string): string {
  return siteUrl(`/locations/${encodeURIComponent(code)}`);
}

// iOS поширює url окремим полем; якщо покласти адресу ще й у message, отримувач
// бачить її двічі. Android читає лише message, тож там адреса потрібна в тексті.
function sharePayload(name: string, url: string) {
  return Platform.OS === 'ios'
    ? { title: name, url }
    : { title: name, message: `${name} — Fade\n${url}` };
}

export async function shareBarberProfile(name: string, slug: string): Promise<void> {
  await Share.share(sharePayload(name, barberProfileUrl(slug)));
}

export async function shareLocation(name: string, code: string): Promise<void> {
  await Share.share(sharePayload(name, locationShareUrl(code)));
}
