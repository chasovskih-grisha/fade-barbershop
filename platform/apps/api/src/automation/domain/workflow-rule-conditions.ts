/** Condition evaluation for the workflow rule engine (T-5020). */
import type { ConditionOperator, RuleCondition } from './workflow-rule-engine';

function readPath(data: Readonly<Record<string, unknown>>, path: string): unknown {
  return path.split('.').reduce<unknown>((current, key) => {
    if (current === null || typeof current !== 'object' || Array.isArray(current)) return undefined;
    return (current as Record<string, unknown>)[key];
  }, data);
}

function asNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function includesValue(actual: unknown, expected: unknown): boolean {
  if (typeof actual === 'string') return actual.includes(String(expected));
  if (Array.isArray(actual)) return actual.includes(expected);
  return false;
}

function compare(operator: ConditionOperator, actual: unknown, expected: unknown): boolean {
  const left = asNumber(actual);
  const right = asNumber(expected);
  if (left === null || right === null) return false;
  if (operator === 'gt') return left > right;
  if (operator === 'gte') return left >= right;
  if (operator === 'lt') return left < right;
  return left <= right;
}

/** Evaluates one condition against the event payload. */
export function matchesCondition(
  condition: RuleCondition,
  data: Readonly<Record<string, unknown>>
): boolean {
  const actual = readPath(data, condition.field);
  if (condition.operator === 'exists') return actual !== undefined && actual !== null;
  if (condition.operator === 'eq') return actual === condition.value;
  if (condition.operator === 'neq') return actual !== condition.value;
  if (condition.operator === 'includes') return includesValue(actual, condition.value);
  return compare(condition.operator, actual, condition.value);
}
