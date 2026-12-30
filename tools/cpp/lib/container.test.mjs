import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { before, describe, it } from 'node:test';

import { runJobs } from './container.mjs';

const commands = {
  fails: 'cat name; echo problem >&2; exit 3',
  leavesFile: 'echo kept > result',
  loops: 'while :; do :; done',
  ignoresSignals: 'trap "" TERM; while :; do :; done',
  connects: 'exec 3<>/dev/tcp/1.1.1.1/53',
  writesForever: 'yes',
  touchesTheImage: 'touch /opt/cpp/file',
};
const commandsApart = {
  hoards: 'text=a; while :; do text=$text$text; done',
  waits: 'sleep 5; cat ../*/name',
};

async function run(all, options) {
  const names = Object.keys(all);
  const jobs = names.map((name) => ({
    files: { name: `I am ${name}\n` },
    command: all[name],
    seconds: /loops|ignores/.test(name) ? 1 : 60,
  }));
  const results = await runJobs(
    jobs,
    async ({ status, output, folder }, index) => ({
      status,
      output: output.slice(0, 200),
      file: await readFile(path.join(folder, 'result'), 'utf8').catch(() => undefined),
      name: names[index],
    }),
    options,
  );
  return Object.fromEntries(results.map((result) => [result.name, result]));
}

describe('runJobs', () => {
  let ended;

  before(async () => {
    ended = await run(commands);
  });

  it('gives back how each job ended, what it wrote and the files it left', () => {
    assert.equal(ended.fails.status, 3);
    assert.equal(ended.fails.output, 'I am fails\nproblem\n');
    assert.equal(ended.leavesFile.status, 0);
    assert.equal(ended.leavesFile.file, 'kept\n');
  });

  it('cuts a job that does not end', () => {
    assert.equal(ended.loops.status, 124);
    assert.equal(ended.ignoresSignals.status, 137);
  });

  it('keeps the jobs away from the network, the disk and the image', () => {
    assert.match(ended.connects.output, /Network is unreachable/);
    assert.match(ended.writesForever.output, /^y\ny\n/);
    assert.notEqual(ended.writesForever.status, 0);
    assert.match(ended.touchesTheImage.output, /Read-only file system/);
  });

  it('keeps each job away from the others when asked to', async () => {
    const { hoards, waits } = await run(commandsApart, { apart: true });

    assert.equal(hoards.status, 137);
    assert.equal(waits.status, 0);
    assert.equal(waits.output, 'I am waits\n');
  });
});
