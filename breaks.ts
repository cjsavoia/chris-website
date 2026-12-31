import { execFile, execFileSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

type Mistake = {
  readonly file: string;
  readonly from: string;
  readonly to: string;
  readonly caughtBy: string;
};

type Report = {
  readonly errors: readonly { readonly message?: string }[];
  readonly stats: { readonly expected: number; readonly unexpected: number };
};

const mistakes: readonly Mistake[] = [
  {
    file: 'worker.ts',
    from: 'redirected.has(hostname) ?',
    to: "hostname.startsWith('chris-website') ?",
    caughtBy: 'www.chrissavoia.com leads to the same page',
  },
  {
    file: 'worker.ts',
    from: "  'Content-Security-Policy',\n",
    to: '',
    caughtBy: 'www.chrissavoia.com leads to the same page',
  },
  {
    file: 'shared/base.css',
    from: 'margin: 0;',
    to: 'margin: 0;\n  min-width: 25rem;',
    caughtBy: '/ fits every screen',
  },
  {
    file: 'shared/base.css',
    from: '  padding: 1.75rem 2rem;',
    to: '  padding: 40rem 0 0;',
    caughtBy: '/no-such-page fits every screen',
  },
  {
    file: 'shared/base.css',
    from: '--quiet: light-dark(#6b6b67',
    to: '--quiet: light-dark(#cccccc',
    caughtBy: '/ is accessible in light and dark mode',
  },
  {
    file: 'features/links/browser.ts',
    from: "item.addEventListener('pointerenter'",
    to: "item.addEventListener('click'",
    caughtBy: 'the gripper brings the drawing of the link a visitor picks',
  },
  {
    file: 'features/links/find.ts',
    from: 'words.every(',
    to: 'words.some(',
    caughtBy: 'a visitor narrows the links by word and topic',
  },
  {
    file: 'features/links/arm/routine.ts',
    from: 'seconds / etchSeconds',
    to: '1',
    caughtBy: 'the laser etches the drawing again',
  },
  {
    file: 'features/links/arm/beam.ts',
    from: "beam.toggleAttribute('hidden', !last);",
    to: "beam.removeAttribute('hidden');",
    caughtBy: 'the laser beam goes out when a drawing is done',
  },
  {
    file: 'shared/base.css',
    from: 'color-scheme: light dark;',
    to: 'color-scheme: light;',
    caughtBy: 'the Scan view follows the device between light and dark',
  },
  {
    file: 'features/links/handle.ts',
    from: 'movementY / track()',
    to: 'movementY / innerWidth / track()',
    caughtBy: 'the handle that the gripper pulls scrolls the page',
  },
  {
    file: 'features/links/arm/kinematics.ts',
    from: 'Math.PI - Math.asin(',
    to: 'Math.PI + Math.asin(',
    caughtBy: 'the arm puts its tool exactly where it is asked to',
  },
  {
    file: 'public/_headers',
    from: '  X-Content-Type-Options: nosniff\n',
    to: '',
    caughtBy: '/ is sent with security headers',
  },
  {
    file: 'shared/page.ts',
    from: '/share-robot.png',
    to: '/missing.png',
    caughtBy: '/ can be shared and found',
  },
  {
    file: 'build.ts',
    from: 'renderSitemap(listed)',
    to: 'renderSitemap(listed.slice(1))',
    caughtBy: 'search engines find every page',
  },
];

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
    throw new Error(`${file} no longer contains ${from}. Update this mistake in breaks.ts.`);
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
