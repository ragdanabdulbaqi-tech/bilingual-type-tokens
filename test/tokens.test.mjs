import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from '../scripts/resolve.mjs';
import { toCss } from '../scripts/build.mjs';

const file = fileURLToPath(new URL('../tokens/type.resolver.json', import.meta.url));
const latin = resolve(file, { script: 'latin' });
const arabic = resolve(file, { script: 'arabic' });
const roles = Object.keys(latin).filter((k) => latin[k].type === 'typography');

test('both scripts define the same tokens', () => {
  assert.deepEqual(Object.keys(latin).sort(), Object.keys(arabic).sort());
});

test('Arabic is never tracked', () => {
  for (const role of roles) assert.equal(arabic[role].value.letterSpacing.value, 0, role);
});

test('Arabic gets more line height and is never set smaller', () => {
  for (const role of roles) {
    assert.ok(arabic[role].value.lineHeight > latin[role].value.lineHeight, role);
    assert.ok(arabic[role].value.fontSize.value >= latin[role].value.fontSize.value, role);
  }
});

test('Latin is the default', () => {
  assert.deepEqual(resolve(file), latin);
});

test('an unknown script is refused', () => {
  assert.throws(() => resolve(file, { script: 'rtl' }), /Unknown context/);
});

test('dist/type.css is up to date', () => {
  assert.equal(readFileSync(new URL('../dist/type.css', import.meta.url), 'utf8'), toCss());
});
