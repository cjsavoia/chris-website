import { execFile, execFileSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  globSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import type { Mistake } from './shared/mistake.ts';

type Report = {
  readonly errors: readonly { readonly message?: string }[];
  readonly stats: { readonly expected: number; readonly unexpected: number };
};

const atOnce = 6;
const firstPort = 8800;
const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard'], { encoding: 'utf8' })
  .trim()
  .split('\n')
  .filter((file) => existsSync(file));

const copySite = (): string => {
  const folder = mkdtempSync(join(tmpdir(), 'break-'));
  for (const file of files) {
    cpSync(file, join(folder, file));
  }
  symlinkSync(resolve('node_modules'), join(folder, 'node_modules'));
  return folder;
};

const makeMistake = (folder: string, { file, from, to }: Mistake): void => {
  const path = join(folder, file);
  const content = readFileSync(path, 'utf8');
  if (!content.includes(from)) {
    throw new Error(`${file} no longer contains ${from}. Update the mistake that says so.`);
  }
  writeFileSync(path, content.replace(from, to));
};

const runTests = (folder: string, port: number, names: readonly string[]): Promise<Report> => {
  const escaped = names.map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const options = ['test', '--project=chrome', '--reporter=json', '--grep', escaped];
  const settings = { cwd: folder, env: { ...process.env, PORT: String(port) }, maxBuffer: 2 ** 26 };
  return new Promise((done) => {
    execFile(join('node_modules', '.bin', 'playwright'), options, settings, (_, output) => {
      done(JSON.parse(output.slice(output.indexOf('{\n'))));
    });
  });
};

const testCopy = async (
  port: number,
  names: readonly string[],
  mistake?: Mistake,
): Promise<Report> => {
  const folder = copySite();
  try {
    if (mistake) {
      makeMistake(folder, mistake);
    }
    const report = await runTests(folder, port, names);
    if (report.errors.length > 0 || report.stats.expected + report.stats.unexpected === 0) {
      throw new Error(`No test ran for "${names}". ${report.errors[0]?.message ?? ''}`);
    }
    return report;
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
};

const mistakes: readonly Mistake[] = (
  await Promise.all(
    globSync('{features,shared}/**/*mistakes.ts')
      .sort()
      .map(async (file): Promise<{ mistakes: readonly Mistake[] }> => import(`./${file}`)),
  )
).flatMap((found) => found.mistakes);

const allNames = [...new Set(mistakes.map(({ caughtBy }) => caughtBy))];
if ((await testCopy(firstPort, allNames)).stats.unexpected > 0) {
  throw new Error('These tests must pass before anything is broken. Run `npm test` first.');
}

const waiting = [...mistakes.entries()];
const checkNext = async (): Promise<void> => {
  const next = waiting.shift();
  if (!next) {
    return;
  }
  const [index, mistake] = next;
  const { stats } = await testCopy(firstPort + 1 + index, [mistake.caughtBy], mistake);
  const caught = stats.unexpected > 0;
  console.log(`${caught ? 'Caught' : 'MISSED'}: ${mistake.file}, by "${mistake.caughtBy}"`);
  if (!caught) {
    process.exitCode = 1;
  }
  await checkNext();
};
await Promise.all(Array.from({ length: atOnce }, checkNext));
