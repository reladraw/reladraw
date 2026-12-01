// `reladraw serve` answers an address it can't read with 400 and keeps serving.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CLI = fileURLToPath(new URL('../dist/cli.js', import.meta.url));

/** Serves a scratch folder holding one diagram; resolves to its address and a way to stop it. */
async function serving() {
  const folder = await mkdtemp(join(tmpdir(), 'reladraw-serve-'));
  await writeFile(join(folder, 'a.reladraw'), 'node a "A"\n');
  const server = spawn(process.execPath, [CLI, 'serve', '.', '--no-open'], { cwd: folder });
  const address = await new Promise((done, fail) => {
    let said = '';
    server.stdout.on('data', (chunk) => {
      said += chunk;
      const found = /http:\/\/127\.0\.0\.1:\d+/.exec(said);
      if (found) done(found[0]);
    });
    server.on('exit', (code) => fail(new Error(`serve stopped (${code}) before saying where it was: ${said}`)));
  });
  return {
    address,
    stop: async () => {
      server.kill();
      await rm(folder, { recursive: true, force: true });
    },
  };
}

test('an address that cannot be decoded gets 400, and the server keeps serving', async () => {
  const { address, stop } = await serving();
  try {
    for (const path of ['/50%off', '/%FF', '/%E0%A4%A']) {
      const response = await fetch(address + path);
      assert.equal(response.status, 400, path);
      assert.match(await response.text(), /couldn't read this address/, path);
    }
    assert.equal((await fetch(address + '/a.reladraw')).status, 200);
  } finally {
    await stop();
  }
});
