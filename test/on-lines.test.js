// A box may be placed on or against a point of a line, or against a line's
// text. The line is drawn first, and the box placed against it.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compile, draw } from '../dist/index.js';

const two = 'node a "A"\nnode b "B"  right of a (gap: 20)\n';

/** The square each icon is drawn in, by order. */
const icons = (svg) => [...svg.matchAll(/<svg x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)].map(([, x, y, w, h]) => ({ x: +x, y: +y, w: +w, h: +h }));
const words = (svg) => Object.fromEntries([...svg.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*>([^<]+)<\/text>/g)].map(([, x, y, text]) => [text, { x: +x, y: +y }]));
const line = (svg) => {
  const [, x1, y1, x2, y2] = /<line x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"/.exec(svg);
  return { x1: +x1, y1: +y1, x2: +x2, y2: +y2 };
};

test('a box on a point halfway along a line is centered on it', () => {
  const svg = compile(`${two}edge req a -> b\nnode m  icon: mail  on req at 1/2`);
  const icon = icons(svg).at(-1);
  const l = line(svg);
  assert.ok(Math.abs(icon.x + icon.w / 2 - (l.x1 + l.x2) / 2) < 1);
  assert.ok(Math.abs(icon.y + icon.h / 2 - l.y1) < 1);
});

test('a box on a line hides the line under it, and is not reported as crossed', () => {
  const result = draw(`${two}edge req a -> b\nnode m  icon: mail  on req at 1/2`);
  assert.match(result.svg, /<mask[^>]*>[\s\S]*<rect[^>]*fill="black"\/>/);
  assert.equal(result.findings.filter((finding) => finding.kind === 'edge-node-overlap').length, 0);
});

test('a box above a line\'s only text sits over it', () => {
  const svg = compile(`${two}edge req a -> b  "sends"\nnode m  icon: mail  above req text`);
  const icon = icons(svg).at(-1);
  assert.ok(icon.y + icon.h < words(svg).sends.y);
});

test('a box below a named text sits under it', () => {
  const svg = compile(`${two}edge req a -> b  "x" (at: 1/4)  "sends" (name: sent, at: 3/4)\nnode m  icon: mail  below sent`);
  const icon = icons(svg).at(-1);
  assert.ok(icon.y > words(svg).sends.y);
  assert.ok(Math.abs(icon.x + icon.w / 2 - words(svg).sends.x) < 1);
});

test('a line may end on a box placed against a line', () => {
  assert.doesNotThrow(() => compile(`${two}edge req a -> b\nnode m  icon: mail  2 above req at 1/2\nnode c "C"  below b (gap: wide)\nedge c -> m`));
});

test('a named point may be on a line', () => {
  assert.doesNotThrow(() => compile(`${two}edge req a -> b\npoint mid  req at 1/2\nnode m  icon: mail  above mid`));
});

test('a container is placed by its child placed against a line', () => {
  assert.doesNotThrow(() => compile(`${two}edge req a -> b\nnode box "Box"  layout: column\nnode box.m  icon: mail  below req at 1/2\nnode box.t "T"`));
});

const refused = (source, pattern) => assert.throws(() => compile(source), (error) => pattern.test(error.message), source);

test('a box placed against a line that ends on it is refused', () => {
  refused(`${two}edge req a -> m\nnode m  icon: mail  above req at 1/2`, /can only be drawn once "m" is placed/);
});

test('req text on a line with several texts is refused, naming them', () => {
  refused(`${two}edge req a -> b  "x"  "y"\nnode m  icon: mail  above req text`, /has 2 texts \("x", "y"\)/);
});

test('a line named as if it were a box is refused, naming its points', () => {
  refused(`${two}edge req a -> b\nnode m  icon: mail  above req`, /which is a line, not a box/);
});

test('a point along a box is refused', () => {
  refused(`${two}edge req a -> b\nnode m  icon: mail  on a at 1/2`, /a is a box, not a line/);
});

test('a line text named like a box is refused', () => {
  refused(`${two}edge req a -> b  "x" (name: a)`, /that name is already taken/);
});

test('the old corner spelling is still refused by name', () => {
  refused('node hub "Hub"\nnode m  icon: mail  on hub at top-right', /no longer how a node is put on a box/);
});
