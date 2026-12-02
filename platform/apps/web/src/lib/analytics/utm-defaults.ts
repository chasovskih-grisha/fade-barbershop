import type { UtmParams } from './analytics-core';

/** T-053f: прямий захід без міток не має лишати атрибуцію порожньою. */
export const UTM_DEFAULTS = {
  utm_source: 'direct',
  utm_medium: 'none',
  utm_content: 'direct',
} as const;

export function withUtmDefaults(utm: UtmParams = {}): UtmParams {
  const present = Object.entries(utm).filter(([, value]) => value !== undefined && value !== '');
  return { ...UTM_DEFAULTS, ...Object.fromEntries(present) };
}
