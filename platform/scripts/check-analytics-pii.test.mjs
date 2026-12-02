import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bannedKeyHits, directPushCount, scanRepo, scanSource } from './check-analytics-pii.mjs';

test('flags banned PII keys inside a trackEvent payload', () => {
  assert.deepEqual(bannedKeyHits(`trackEvent('x', { phone: '1', email: 'a' })`), [
    'phone',
    'email',
  ]);
});

test('allows contract keys that merely contain a banned word', () => {
  assert.deepEqual(
    bannedKeyHits(`trackEvent('x', { service_name: 'fade', error_code: 'E1', funnel_id: 'f' })`),
    []
  );
});

test('does not mistake a type annotation for an analytics payload', () => {
  assert.deepEqual(bannedKeyHits(`service: { name: string; id: string }`), []);
});

test('detects direct dataLayer.push except in the core bridge', () => {
  assert.equal(directPushCount(`window.dataLayer.push({ event: 'x' })`), 1);
  assert.deepEqual(scanSource(`window.dataLayer.push({})`), [
    'direct dataLayer.push outside analytics-core',
  ]);
  assert.deepEqual(scanSource(`window.dataLayer.push({})`, { allowDirectPush: true }), []);
});

test('the analytics tree carries no PII keys and no stray dataLayer.push', () => {
  assert.deepEqual(scanRepo('apps/web/src/lib/analytics'), []);
});
