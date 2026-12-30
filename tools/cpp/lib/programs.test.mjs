import assert from 'node:assert/strict';
import { before, describe, it } from 'node:test';

import { runPrograms } from './programs.mjs';

const race = `
#include <thread>
int counter = 0;
int main() {
  std::thread other([] { ++counter; });
  ++counter;
  other.join();
}`;

const sources = {
  fine: '#include <memory>\nint main() { return *std::make_unique<int>(0); }',
  leaks: 'int main() { new int(1); }',
  usesAfterFree: 'int main() {\n  int* p = new int(1);\n  delete p;\n  return *p;\n}',
  overflows: '#include <climits>\nvolatile int max = INT_MAX;\nint main() { max = max + 1; }',
  races: race,
  loops: 'int main() { while (true) asm(""); }',
  hoards: '#include <vector>\nint main() { while (true) new std::vector<char>(1 << 24, 1); }',
  fails: '#include <cassert>\nint main() { assert(1 + 1 == 3); }',
  doesNotCompile: 'int main() {\n  retrun 0;\n}',
  connects: `
#include <arpa/inet.h>
#include <sys/socket.h>
#include <cstdio>
int main() {
  sockaddr_in address{.sin_family = AF_INET, .sin_port = htons(443), .sin_addr = {htonl(0x01010101)}};
  int s = socket(AF_INET, SOCK_STREAM, 0);
  if (connect(s, reinterpret_cast<sockaddr*>(&address), sizeof address) == 0) return 0;
  std::perror("connect");
  return 1;
}`,
  isTheLesson: '#include "lesson/sum.cpp"',
  usesTheLesson: `
#define main lesson_main
#include "lesson/sum.cpp"
#undef main
int main() { return sum(2, -2); }`,
  usesABrokenLesson: '#include "lesson/broken.cpp"\nint main() {}',
  racesOnPurpose: `// Expects: data race\n${race}`,
  freesTwiceOnPurpose:
    '// Expects: attempting double-free\nint main() { int* p = new int; delete p; delete p; }',
  doesNotRace: '// Expects: data race\nint main() {}',
  failsInAnotherWay: '// Expects: data race\nint main() { new int(1); }',
};

const file = 'src/lessons/Lesson07_X.tsx';
const examples = [
  {
    name: 'sum',
    file,
    text: 'int sum(int a, int b) { return a + b; }\nint main() { return sum(1, -1); }',
    lines: [3, 4],
  },
  { name: 'broken', file, text: 'int a;\nint b = c;', lines: [40, 41] },
];

describe('runPrograms', () => {
  let messages;

  before(async () => {
    const programs = Object.entries(sources).map(([name, source]) => ({
      file: `tools/cpp/lessons/007/${name}.cpp`,
      source,
      examples,
    }));
    const results = await runPrograms(programs, { seconds: 20 });
    messages = Object.fromEntries(
      Object.keys(sources).map((name, index) => [name, results[index]]),
    );
  });

  it('accepts a program that ends well, and uses the code of the lesson', () => {
    assert.deepEqual(messages.fine, []);
    assert.deepEqual(messages.isTheLesson, []);
    assert.deepEqual(messages.usesTheLesson, []);
  });

  it('detects the errors of memory, of undefined behaviour and of threads', () => {
    assert.match(messages.leaks.join(), /memory check.* leaked in 1 allocation/);
    assert.match(
      messages.usesAfterFree.join(),
      /memory check.* heap-use-after-free .*usesAfterFree\.cpp:4/,
    );
    assert.match(
      messages.overflows.join(),
      /memory check.*overflows\.cpp:3.* signed integer overflow/,
    );
    assert.match(messages.races.join(), /threads check.* data race .*races\.cpp/);
    assert.equal(messages.races.length, 1);
  });

  it('cuts the program that does not end or that takes too much memory', () => {
    assert.deepEqual(messages.loops, [
      'memory check: it did not end in 20 seconds',
      'threads check: it did not end in 20 seconds',
    ]);
    assert.deepEqual(messages.hoards, [
      'memory check: it was killed for taking too much memory or for not ending in time',
      'threads check: it was killed for taking too much memory or for not ending in time',
    ]);
  });

  it('does not let a program reach the network', () => {
    assert.match(messages.connects.join(), /connect: Network is unreachable/);
  });

  it('fails with the program that ends badly or does not compile', () => {
    assert.match(messages.fails.join(), /Assertion `1 \+ 1 == 3' failed/);
    assert.deepEqual(messages.doesNotCompile, [
      "it does not compile: tools/cpp/lessons/007/doesNotCompile.cpp:2:3: error: 'retrun' was not declared in this scope",
    ]);
    assert.deepEqual(messages.usesABrokenLesson, [
      "it does not compile: src/lessons/Lesson07_X.tsx:41:9: error: 'c' was not declared in this scope",
    ]);
  });

  it('accepts the fault that a program is there to show, and no other', () => {
    assert.deepEqual(messages.racesOnPurpose, []);
    assert.deepEqual(messages.freesTwiceOnPurpose, []);
    assert.deepEqual(messages.doesNotRace, ['it expects "data race" and no check says it']);
    const [missing, other] = messages.failsInAnotherWay;
    assert.equal(missing, 'it expects "data race" and no check says it');
    assert.match(other, /^memory check: .* leaked/);
  });
});
