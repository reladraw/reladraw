// Links that would run what they carry when clicked are refused, wherever a
// link is written; every other address is accepted.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compile } from '../dist/index.js';

const refused = (source, scheme) =>
  assert.throws(() => compile(source), (error) => error.message.includes(`is a ${scheme}: link`), source);

test('a url: may not be javascript:, vbscript: or data:', () => {
  refused('node a  url: "javascript:alert(1)"', 'javascript');
  refused('node a  url: "vbscript:msgbox(1)"', 'vbscript');
  refused('node a  url: "data:text/html,<script>alert(1)</script>"', 'data');
});

test('a refused scheme is caught however it is written', () => {
  refused('node a  url: "JavaScript:alert(1)"', 'javascript');
  refused('node a  url: "  javascript:alert(1)"', 'javascript');
  refused('node a  url: "java\tscript:alert(1)"', 'javascript');
});

test('a line, a second link and a declared link are checked too', () => {
  refused('node a\nnode b  right of a\nedge a -> b  url: "javascript:alert(1)"', 'javascript');
  refused('node a  url: "https://example.com" "javascript:alert(1)"', 'javascript');
  refused('url bad "javascript:alert(1)"\nnode a  url: bad', 'javascript');
});

test("a description's links follow the same rule", () => {
  refused('node a  description: "see [here](javascript:alert(1))"', 'javascript');
  refused('node a\ndescription notes "see [here](data:text/html,x)"\nnode b  description: notes  right of a', 'data');
});

test('every other address is accepted', () => {
  for (const href of ['https://example.com', 'http://example.com', 'mailto:someone@example.com', 'vscode://file/home/notes.md', 'obsidian://open?vault=notes', 'docs/arch.html', '#server']) {
    assert.match(compile(`node a  url: "${href}"`), /<a href=/, href);
    assert.doesNotThrow(() => compile(`node a  description: "see [here](${href})"`), href);
  }
});
