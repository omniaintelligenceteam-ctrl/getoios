import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
// @mutation Restore .glass as a button, recolor a logo or remove liquid input to turn this red.
const get = file => readFileSync('public/jarvis/' + file, 'utf8');
const html = get('index.html'), core = get('afterglow.js').split('function setMenu')[0];
const hero = html.match(/<section[^>]*id="afterglow"[\s\S]*?<\/section>/)?.[0] || '';
assert.match(hero, /id="liquid"/);
assert.doesNotMatch(hero, /<button\b[^>]*(?:glass|data-track)|night-player|#(?:play|pause)\b|(?:play|pause) orb/i, 'The hero must not be a player');
assert.match(hero, /href="#start"/);
assert.equal((html.match(/class="listen player"/g)||[]).length, 2, 'Keep both opt-in voice samples');
const brand = get('assets/brand/mark-purple-white.svg');
const paths = svg => [...svg.matchAll(/\bd="([^"]+)"/g)].map(m => m[1]);
const copies = [...html.matchAll(/class="(?:tiny)?brand"[^>]*>([\s\S]*?)<\/(?:a|span)>/g)];
assert.ok(copies.length >= 4);
for(const [,mark] of copies) {
  if (mark.includes('/jarvis/assets/brand/mark-purple-white.svg')) continue;
  const source = mark.includes('#oios-mark') ? html.match(/<symbol id="oios-mark"[^>]*>[\s\S]*?<\/symbol>/)?.[0] : mark;
  assert.deepEqual(paths(source), paths(brand));
  assert.match(source, /#762bee/i);
  assert.match(source, /#ffffff/i);
}
assert.match(core, /pointermove/);
assert.match(core, /pointerleave/);
assert.match(core, /prefers-reduced-motion/);
assert.doesNotMatch(core, /(?:play|pause) orb animation/i);
assert.match(core, /uniform\s+(?:\w+\s+)?vec[234]\s+\w+/);
assert.match(core, /gl\.uniform[234]f/);
console.log('PASS hero, brand, input and voice contracts');
