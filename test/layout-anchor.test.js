// One child of a laid-out container may be placed against a box outside it,
// which places the whole container; the layout arranges the rest around it.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compile } from '../dist/index.js';

/** Where each one-word text is drawn, by its text. */
const texts = (source) =>
  Object.fromEntries(
    [...compile(source).matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*>(\w+)<\/text>/g)].map(([, x, y, text]) => [text, { x: +x, y: +y }]),
  );

test('a column child placed right of a box outside sits level with it, the others above and below', () => {
  const at = texts('node x "X"\nnode g "G"  layout: column\nnode g.a "A"\nnode g.b "B"  right of x\nnode g.c "C"');
  assert.equal(at.B.y, at.X.y);
  assert.ok(at.B.x > at.X.x);
  assert.ok(at.A.y < at.B.y && at.B.y < at.C.y);
  assert.equal(at.A.x, at.B.x);
});

test('a row child placed below a box outside sits under it, the others beside it', () => {
  const at = texts('node x "X"\nnode g "G"  layout: row\nnode g.a "A"\nnode g.b "B"  below x\nnode g.c "C"');
  assert.equal(at.B.x, at.X.x);
  assert.ok(at.B.y > at.X.y);
  assert.ok(at.A.x < at.B.x && at.B.x < at.C.x);
});

const refused = (source, pattern) => assert.throws(() => compile(source), (error) => pattern.test(error.message), source);

test('a second placed child is refused, naming both', () => {
  refused('node x "X"\nnode g "G"  layout: column\nnode g.a "A"  right of x\nnode g.b "B"  right of x', /"g\.a" and "g\.b" are both placed/);
});

test('a child placed against a sibling is refused, naming the layout', () => {
  refused('node x "X"\nnode g "G"  layout: column\nnode g.a "A"\nnode g.b "B"  below g.a', /"g\.b" is placed against something inside "g"/);
});

test('a placed child in a container that places itself is refused as placed twice', () => {
  refused('node x "X"\nnode g "G"  below x  layout: column\nnode g.a "A"\nnode g.b "B"  right of x', /"g" is placed twice/);
});
