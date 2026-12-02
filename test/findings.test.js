// A line lying along a box's border is drawn as written and reported, since
// the border hides it; one meeting a side, or along a box that draws no
// border, is not.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { draw } from '../dist/index.js';

const along = (source) =>
  draw(source).findings.filter((finding) => finding.kind === 'edge-node-overlap' && finding.message.includes('runs along'));

test('a straight line from top to top of two level boxes is reported, naming the square path', () => {
  const found = along('node a  "A"\nnode b  "B"  right of a\nedge b -> a  from: top  to: top');
  assert.equal(found.length, 2);
  assert.match(found[0].message, /runs along its own box \S+, on its top/);
  assert.match(found[0].message, /line: \(path: square\)/);
});

test('the same line along a box it does not connect is reported, with no hint', () => {
  const found = along(
    'node a  "A"\nnode m  "M"  right of a\nnode b  "B"  right of m\nedge a -> b  from: top  to: top  line: (path: straight)',
  );
  assert.ok(found.some((finding) => /runs along node m, on its top/.test(finding.message) && !finding.message.includes('path: square')));
});

test('a box that draws no border hides nothing', () => {
  assert.equal(along('node a  "A"  shape: none\nnode b  "B"  right of a  shape: none\nedge b -> a  from: top  to: top').length, 0);
  assert.equal(along('node a  "A"  border: none\nnode b  "B"  right of a  border: none\nedge b -> a  from: top  to: top').length, 0);
});

test('a line meeting a side, or going round, is not along it', () => {
  assert.equal(along('node a  "A"\nnode b  "B"  right of a\nedge a -> b').length, 0);
  assert.equal(along('node a  "A"\nnode b  "B"  right of a\nedge b -> a  from: top  to: top  line: (path: square)').length, 0);
});
