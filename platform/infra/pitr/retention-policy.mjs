// T-300 · Retention policy for backups and personal data.
//
// The drill proves a backup restores; this module proves the rotation that keeps
// the backups around long enough to matter, and that the AI-photo retention
// from ADR 0008/0015 (12 months) is covered by it. The numbers below are the
// production rotation; a deployment that reduces any of them fails the drill
// suite instead of silently shortening the window.

export const DEFAULT_RETENTION_POLICY = Object.freeze({
  /** Daily backups kept. Must cover at least one RPO day. */
  daily: 14,
  /** Weekly backups kept. Must span at least a month. */
  weekly: 8,
  /** Monthly backups kept. Must cover the 12-month AI-photo retention. */
  monthly: 12,
  /** Months an AI-generated photo may be kept (ADR 0008/0015). */
  aiPhotoMonths: 12,
  /** Longest acceptable gap between two backups, in hours. */
  rpoHours: 24,
});

const POSITIVE_INTEGER_KEYS = ['daily', 'weekly', 'monthly', 'aiPhotoMonths', 'rpoHours'];

/** Problems with a retention policy; empty when it satisfies every rule. */
export function retentionProblems(policy = DEFAULT_RETENTION_POLICY) {
  const problems = [];

  for (const key of POSITIVE_INTEGER_KEYS) {
    const value = policy?.[key];
    if (!Number.isInteger(value) || value <= 0) {
      problems.push(`${key}: must be a positive integer, got ${String(value)}`);
    }
  }
  if (problems.length) return problems;

  if (policy.daily < 1) {
    problems.push('daily: at least one daily backup is required');
  }
  if (policy.daily * 24 < policy.rpoHours) {
    problems.push(
      `daily: ${policy.daily} day(s) of retention cannot cover an RPO of ${policy.rpoHours}h`
    );
  }
  if (policy.weekly * 7 < 28) {
    problems.push('weekly: fewer than 4 weeks of weekly backups cannot span a month');
  }
  if (policy.monthly < 12) {
    problems.push(
      `monthly: ${policy.monthly} month(s) of retention is shorter than the 12-month AI-photo retention`
    );
  }
  if (policy.aiPhotoMonths > policy.monthly) {
    problems.push(
      `aiPhotoMonths: ${policy.aiPhotoMonths} exceeds the ${policy.monthly}-month backup window`
    );
  }
  if (policy.rpoHours > 24) {
    problems.push(`rpoHours: ${policy.rpoHours}h is longer than the 24h restore objective`);
  }

  return problems;
}

/** Human-readable one-liner for the drill log. */
export function describeRetention(policy = DEFAULT_RETENTION_POLICY) {
  return `retention: ${policy.daily}d/${policy.weekly}w/${policy.monthly}m, ai-photo ${policy.aiPhotoMonths}m, RPO ${policy.rpoHours}h`;
}
