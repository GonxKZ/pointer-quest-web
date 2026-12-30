import { execFile, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { availableParallelism, tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const run = promisify(execFile);
const IMAGE = fileURLToPath(new URL('../image/', import.meta.url));
// Some lessons use instructions of these processors. On any other, Docker imitates them.
const PLATFORM = '--platform=linux/amd64';

// How many jobs run at a time, and how much memory there is for each one.
const PARALLEL = Math.min(4, availableParallelism());
const GIGABYTES = 1.5;

/**
 * Runs each job in a folder of its own, several at a time, in a container without network.
 *
 * They all share the container, which is faster. With `apart` each one has its own, so that a job
 * can neither see the others nor take their memory.
 *
 * @template T
 * @param {{ files: Record<string, string>, command: string, seconds: number }[]} jobs
 * @param {(ended: { status: number, output: string, folder: string }, index: number) => T} read
 *   Takes from each folder what is needed, because they are deleted afterwards.
 * @returns {Promise<Awaited<T>[]>}
 */
export async function runJobs(jobs, read, { apart = false } = {}) {
  if (jobs.length === 0) return [];
  const image = await prepareImage();
  const work = await mkdtemp(path.join(tmpdir(), 'pointer-quest-cpp-'));
  const folders = jobs.map((_, index) => path.join(work, apart ? `${index}` : 'all', `${index}`));
  try {
    for (const [index, { files, command, seconds }] of jobs.entries()) {
      for (const [name, text] of Object.entries({ ...files, command, seconds: `${seconds}` })) {
        const file = path.join(folders[index], name);
        await mkdir(path.dirname(file), { recursive: true });
        await writeFile(file, text);
      }
    }
    if (apart) await inTurns(folders, (folder) => runContainer(image, path.dirname(folder), 1));
    else await runContainer(image, path.join(work, 'all'), PARALLEL);

    const results = [];
    for (const [index, folder] of folders.entries()) {
      const status = Number(await readFile(path.join(folder, 'status'), 'utf8'));
      const output = await readFile(path.join(folder, 'output'), 'utf8');
      results.push(await read({ status, output, folder }, index));
    }
    return results;
  } finally {
    await rm(work, { recursive: true, force: true });
  }
}

async function inTurns(items, start) {
  const pending = items.values();
  const worker = async () => {
    for (const item of pending) await start(item);
  };
  const ended = await Promise.allSettled(Array.from({ length: PARALLEL }, worker));
  const failed = ended.find(({ status }) => status === 'rejected');
  if (failed) throw failed.reason;
}

/** Runs the jobs that there are in a folder, some of them at a time. */
function runContainer(image, folder, parallel) {
  const memory = `${parallel * GIGABYTES}g`;
  return run('docker', [
    'run',
    PLATFORM,
    '--rm',
    '--init',
    `--name=${path.relative(tmpdir(), folder).replaceAll(path.sep, '-')}`,
    '--network=none',
    `--memory=${memory}`,
    `--memory-swap=${memory}`,
    '--pids-limit=2048',
    `--user=${process.getuid()}:${process.getgid()}`,
    '--cap-drop=ALL',
    '--security-opt=no-new-privileges',
    // ThreadSanitizer turns off the random placement of memory, and Docker's own list of allowed
    // system calls does not let it.
    '--security-opt=seccomp=unconfined',
    '--read-only',
    '--tmpfs=/tmp',
    `--volume=${folder}:/work`,
    image,
    'run-jobs',
    `${parallel}`,
  ]);
}

/** Builds the image the first time, and again when any of its files changes. */
async function prepareImage() {
  const hash = createHash('sha256');
  for (const file of (await readdir(IMAGE)).sort()) {
    hash.update(`${file}\0`).update(await readFile(path.join(IMAGE, file)));
  }
  const image = `pointer-quest-cpp:${hash.digest('hex').slice(0, 12)}`;
  try {
    await run('docker', ['image', 'inspect', image]);
  } catch (error) {
    if (error.code === 'ENOENT') {
      throw new Error('The compilers live in a Docker image, and Docker is not installed', {
        cause: error,
      });
    }
    await build(image);
  }
  return image;
}

async function build(image) {
  process.stderr.write(`Building ${image}: the first time takes a few minutes\n`);
  const child = spawn('docker', ['build', PLATFORM, '--tag', image, IMAGE], {
    stdio: ['ignore', 2, 2],
  });
  const code = await new Promise((resolve, reject) => {
    child.on('error', reject).on('close', resolve);
  });
  if (code !== 0) throw new Error(`docker build ended with status ${code}`);
}
