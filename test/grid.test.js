// `layout: grid` puts a container's children in rows and columns, in written
// order: across unless only `rows:` is given, and then down.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compile } from '../dist/index.js';

/** Where each one-word text is drawn, by its text. */
const texts = (source) =>
  Object.fromEntries(
    [...compile(source).matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*>(\w+)<\/text>/g)].map(([, x, y, text]) => [text, { x: +x, y: +y }]),
  );

const NAMES = [...'ABCDEFGHIJKLMNOP'];

/** A grid of `count` one-letter boxes. */
const grid = (count, bracket = '') =>
  `node g ""  layout: grid${bracket}\n` + NAMES.slice(0, count).map((name) => `node g.${name.toLowerCase()} "${name}"`).join('\n');

/** The grid as its rows of letters, read off the drawing. */
const rows = (count, bracket) => {
  const at = Object.entries(texts(grid(count, bracket)));
  const ys = [...new Set(at.map(([, { y }]) => y))].sort((a, b) => a - b);
  return ys.map((y) => at.filter(([, one]) => one.y === y).sort((a, b) => a[1].x - b[1].x).map(([name]) => name).join(''));
};

test('columns: fills across, then starts a new row', () => {
  assert.deepEqual(rows(8, ' (columns: 3)'), ['ABC', 'DEF', 'GH']);
});

test('rows: fills down, then starts a new column', () => {
  assert.deepEqual(rows(8, ' (rows: 3)'), ['ADG', 'BEH', 'CF']);
});

test('both fill across', () => {
  assert.deepEqual(rows(5, ' (columns: 3, rows: 2)'), ['ABC', 'DE']);
});

test('neither is as near square as the count allows, filled across', () => {
  assert.deepEqual(rows(1), ['A']);
  assert.deepEqual(rows(3), ['AB', 'C']);
  assert.deepEqual(rows(8), ['ABC', 'DEF', 'GH']);
  assert.deepEqual(rows(10), ['ABCD', 'EFGH', 'IJ']);
});

test('columns line up under a wide box, and align-children says how', () => {
  const source = (bracket) =>
    `node g ""  layout: grid (columns: 2${bracket})\nnode g.a "A"\nnode g.b "B"\nnode g.c "Considerably"\nnode g.d "D"`;
  const middle = texts(source(''));
  assert.equal(middle.A.x, middle.Considerably.x);
  assert.equal(middle.B.x, middle.D.x);
  const left = texts(source(', align-children: left'));
  assert.ok(left.A.x < left.Considerably.x);
  assert.equal(left.B.x, left.D.x);
});

test('widths: match makes every box as wide as the widest, so the columns are even', () => {
  const at = texts('node g ""  layout: grid (columns: 3, widths: match)\nnode g.a "A"\nnode g.b "Considerably"\nnode g.c "C"');
  assert.ok(Math.abs(at.Considerably.x - at.A.x - (at.C.x - at.Considerably.x)) < 0.1);
});

test('a title is not one of the boxes, and neither is a heading', () => {
  const at = texts('node g  heading: g.h  layout: grid (columns: 2, rows: 1)\nnode g.h "H"\nnode g.a "A"\nnode g.b "B"');
  assert.equal(at.A.y, at.B.y);
  assert.ok(at.H.y < at.A.y);
});

test('one child placed against a box outside places the whole grid', () => {
  const at = texts('node x "X"\nnode g ""  layout: grid (columns: 2)\nnode g.a "A"\nnode g.b "B"\nnode g.c "C"  right of x\nnode g.d "D"');
  assert.equal(at.C.y, at.X.y);
  assert.ok(at.A.y < at.C.y && at.A.x === at.C.x && at.D.x > at.C.x);
});

const refused = (source, pattern) => assert.throws(() => compile(source), (error) => pattern.test(error.message), source);

test('what a grid cannot take is refused by name', () => {
  refused(grid(7, ' (columns: 3, rows: 2)'), /holds 6, and it has 7 children/);
  refused(grid(3, ' (columns: 0)'), /columns: takes a whole number/);
  refused(grid(3, ' (rows: 1.5)'), /rows: takes a whole number/);
  refused(grid(3, ' (widths: fill)'), /use widths: match/);
  refused(grid(3, ' (centers: 5 apart)'), /spaces its children with gap:/);
  refused(grid(3, ' (step: 1)'), /belongs to layout: deck/);
  refused(grid(3, ' (order: down)'), /order/);
  refused('node g ""  layout: column (columns: 2)\nnode g.a "A"', /columns: belongs to layout: grid/);
  refused('node g ""  layout: grid (widths: match)\nnode g.a "A"  width: 20\nnode g.b "B"', /sets every child's width/);
});
