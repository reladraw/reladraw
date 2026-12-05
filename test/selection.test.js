// Selecting a box on a page lights what feeds it and what it feeds. Which end
// of a line feeds the other is read from the arrowheads as drawn, wherever
// they were written.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pageData } from '../dist/page-data.js';

// The line from a to b in `lines`, as the page reads it: [upstream, downstream].
const ends = (lines) => {
  const source = `style back  from-mark: arrow\nnode a\nnode b  right of a\n${lines}`;
  const [edge] = pageData(source, 'test.reladraw').data.graph.edges;
  return [edge.up, edge.down];
};

test('the arrow written in the line gives the direction', () => {
  assert.deepEqual(ends('edge a -> b'), ['a', 'b']);
  assert.deepEqual(ends('edge a <- b'), ['b', 'a']);
});

test('an arrowhead from from-mark:, to-mark: or a style counts', () => {
  assert.deepEqual(ends('edge a -- b  from-mark: arrow'), ['b', 'a']);
  assert.deepEqual(ends('edge a -- b  style: back'), ['b', 'a']);
  assert.deepEqual(ends('edge b -- a  to-mark: vee'), ['b', 'a']);
});

test('a mark that is not an arrowhead says nothing about direction', () => {
  assert.deepEqual(ends('edge a o-- b'), ['a', 'b']);
  assert.deepEqual(ends('edge a diamond-- b'), ['a', 'b']);
});

test('arrowheads at both ends, or none, keep the written order', () => {
  assert.deepEqual(ends('edge a <-> b'), ['a', 'b']);
  assert.deepEqual(ends('edge a -- b'), ['a', 'b']);
});
