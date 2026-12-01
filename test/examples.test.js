// Every example draws without an error. This says nothing about whether the
// pictures are right, only that each file is still accepted.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { compile } from '../dist/index.js';

const folder = new URL('../examples/', import.meta.url);
const names = (await readdir(folder)).filter((name) => name.endsWith('.reladraw'));

test('there are examples to draw', () => assert.ok(names.length > 0));

for (const name of names) {
  test(`examples/${name} draws`, async () => {
    const svg = compile(await readFile(new URL(name, folder), 'utf8'));
    assert.match(svg, /^<svg[\s>]/);
  });
}
