/**
 * Contextual tip presets (T-5202): percentages come from the location policy and
 * shift with the service mix; the client's own last tip is offered first.
 * Nothing here charges — a tip needs an explicit client action.
 */

export type TipServiceKind = 'cut' | 'beard' | 'wash';

export interface TipServiceLine {
  readonly kind: TipServiceKind;
  readonly priceMinor: number;
}

/** Percent presets a location allows; amounts are always derived from the bill. */
export interface TipPolicy {
  readonly presets: readonly number[];
  readonly maxPercent: number;
}

export interface TipPreset {
  readonly percent: number;
  readonly amountMinor: number;
  /** True only for the percent the client tipped last time on this service. */
  readonly isLastTip: boolean;
}

export interface TipSuggestionInput {
  readonly billMinor: number;
  readonly services: readonly TipServiceLine[];
  readonly policy: TipPolicy;
  readonly lastTipPercent?: number | null;
}

export const DEFAULT_TIP_POLICY: TipPolicy = {
  presets: [5, 10, 15, 20],
  maxPercent: 30,
};

/** A cut with a beard is a longer chair than a wash, and the presets follow. */
function mixShift(services: readonly TipServiceLine[]): number {
  const kinds = new Set(services.map((line) => line.kind));
  if (kinds.has('cut') && kinds.has('beard')) return 5;
  if (kinds.size === 1 && kinds.has('wash')) return -5;
  return 0;
}

function clampPercent(percent: number, policy: TipPolicy): number {
  return Math.min(Math.max(percent, 0), policy.maxPercent);
}

function percentPresets(services: readonly TipServiceLine[], policy: TipPolicy): number[] {
  const shift = mixShift(services);
  const unique = new Set<number>();
  for (const preset of policy.presets) {
    if (!Number.isFinite(preset)) continue;
    unique.add(clampPercent(Math.round(preset) + shift, policy));
  }
  return [...unique].sort((left, right) => left - right);
}

/**
 * Presets for one bill, ascending by percent. An empty list means there is
 * nothing to tip on — the caller must not invent a charge of its own.
 */
export function suggestTipPresets(input: TipSuggestionInput): TipPreset[] {
  const bill = Math.round(input.billMinor);
  if (bill <= 0) return [];

  const percents = percentPresets(input.services, input.policy);
  const last = input.lastTipPercent ?? null;
  const lastOffered =
    last !== null && last > 0 && last <= input.policy.maxPercent ? Math.round(last) : null;
  const ordered =
    lastOffered === null ? percents : [lastOffered, ...percents.filter((p) => p !== lastOffered)];

  return ordered
    .filter((percent) => percent > 0)
    .map((percent) => ({
      percent,
      amountMinor: Math.round((bill * percent) / 100),
      isLastTip: percent === lastOffered,
    }));
}
