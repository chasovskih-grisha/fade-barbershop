import { DEFAULT_TIP_POLICY, suggestTipPresets, type TipPolicy } from './tip-suggestions';

const cut = { kind: 'cut' as const, priceMinor: 30_000 };
const beard = { kind: 'beard' as const, priceMinor: 20_000 };
const wash = { kind: 'wash' as const, priceMinor: 10_000 };

const policy: TipPolicy = { presets: [5, 10, 15], maxPercent: 25 };

describe('tip suggestions (T-5202)', () => {
  it('takes the percentages from the location policy, not from the client', () => {
    const presets = suggestTipPresets({ billMinor: 50_000, services: [cut], policy });

    expect(presets.map((preset) => preset.percent)).toEqual([5, 10, 15]);
  });

  it('shifts presets up for a cut with a beard and down for a wash alone', () => {
    const longerChair = suggestTipPresets({ billMinor: 50_000, services: [cut, beard], policy });
    const washOnly = suggestTipPresets({ billMinor: 10_000, services: [wash], policy });

    expect(longerChair.map((preset) => preset.percent)).toEqual([10, 15, 20]);
    expect(washOnly.map((preset) => preset.percent)).toEqual([5, 10]);
  });

  it('derives every amount from the bill', () => {
    const presets = suggestTipPresets({ billMinor: 50_000, services: [cut], policy });

    expect(presets[1]).toEqual({ percent: 10, amountMinor: 5_000, isLastTip: false });
  });

  it('offers the client’s own last tip first and only once', () => {
    const presets = suggestTipPresets({
      billMinor: 50_000,
      services: [cut],
      policy,
      lastTipPercent: 15,
    });

    expect(presets.map((preset) => preset.percent)).toEqual([15, 5, 10]);
    expect(presets[0]).toEqual({ percent: 15, amountMinor: 7_500, isLastTip: true });
  });

  it('ignores a last tip the policy does not allow', () => {
    const presets = suggestTipPresets({
      billMinor: 50_000,
      services: [cut],
      policy,
      lastTipPercent: 40,
    });

    expect(presets.map((preset) => preset.percent)).toEqual([5, 10, 15]);
    expect(presets.some((preset) => preset.isLastTip)).toBe(false);
  });

  it('never suggests a percent above the policy ceiling', () => {
    const tight: TipPolicy = { presets: [10, 20, 30], maxPercent: 20 };
    const presets = suggestTipPresets({ billMinor: 50_000, services: [cut], policy: tight });

    expect(presets.map((preset) => preset.percent)).toEqual([10, 20]);
  });

  it('suggests nothing when there is no bill to tip on', () => {
    expect(suggestTipPresets({ billMinor: 0, services: [cut], policy })).toEqual([]);
  });

  it('ships a neutral default policy that never preselects the maximum', () => {
    const presets = suggestTipPresets({
      billMinor: 50_000,
      services: [cut],
      policy: DEFAULT_TIP_POLICY,
    });

    expect(presets.map((preset) => preset.percent)).toEqual([5, 10, 15, 20]);
    expect(presets.some((preset) => preset.isLastTip)).toBe(false);
  });
});
