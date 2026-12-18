// An icon is a label on a line, as a text is: `icon mail (…)`. A text may be
// named, and a label placed against it; `badge:` is an icon right of a text.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compile, draw } from '../dist/index.js';

const two = 'node a "A"\nnode b "B"  right of a (gap: 16)\n';

/** The square each icon label is drawn in, in written order. */
const icons = (svg) => [...svg.matchAll(/<svg x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)].map(([, x, y, w, h]) => ({ x: +x, y: +y, w: +w, h: +h }));
/** Where each text is drawn, by its words. */
const words = (svg) => Object.fromEntries([...svg.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*>([^<]+)<\/text>/g)].map(([, x, y, text]) => [text, { x: +x, y: +y }]));

test('an icon alone sits at the middle of its line', () => {
  const svg = compile(`${two}edge a -> b  icon mail`);
  const [icon] = icons(svg).slice(-1);
  const at = words(svg);
  assert.ok(icon.x > at.A.x && icon.x + icon.w < at.B.x);
});

test('an icon takes a text\'s placements', () => {
  const below = icons(compile(`${two}edge a -> b  icon mail (below edge)`)).at(-1);
  const middle = icons(compile(`${two}edge a -> b  icon mail`)).at(-1);
  assert.ok(below.y > middle.y);
});

test('an icon placed against a named text goes beside it', () => {
  const svg = compile(`${two}edge a -> b  "sends" (name: s, at: 1/3)  icon mail (left of s)`);
  const icon = icons(svg).at(-1);
  assert.ok(icon.x + icon.w < words(svg).sends.x);
});

test('a badge sits right of its text, the two centered together', () => {
  const svg = compile(`${two}edge a -> b  "sends" (badge: mail)`);
  const icon = icons(svg).at(-1);
  assert.ok(icon.x > words(svg).sends.x);
});

test('a badge above its line clears the line with the picture too, not only the words', () => {
  const svg = compile(`${two}edge a -> b  "queued" (above edge, badge: mail)`);
  const icon = icons(svg).at(-1);
  const [, y] = /<line x1="[\d.]+" y1="([\d.]+)"/.exec(svg);
  assert.ok(icon.y + icon.h < +y);
});

test('an icon label draws no overlap when it fits', () => {
  assert.equal(draw(`${two}edge a -> b  "sends" (badge: mail)`).findings.length, 0);
});

const refused = (source, pattern) => assert.throws(() => compile(source), (error) => pattern.test(error.message), source);

test('a label placed against a text and along the line is refused', () => {
  refused(`${two}edge a -> b  "x" (name: s)  icon mail (left of s, at: 1/4)`, /both say where along the line/);
});

test('labels placed against each other in a circle are refused', () => {
  refused(`${two}edge a -> b  "x" (name: s, left of m)  icon mail (name: m, left of s)`, /in a circle/);
});

test('two labels with one name are refused', () => {
  refused(`${two}edge a -> b  "x" (name: s)  "y" (name: s)`, /two labels are named s/);
});

test('a badge on an icon is refused', () => {
  refused(`${two}edge a -> b  icon mail (badge: clock)`, /a badge goes beside a text/);
});

test('an unknown icon is refused by name', () => {
  refused(`${two}edge a -> b  icon nosuchicon`, /no icon called "nosuchicon"/);
});
