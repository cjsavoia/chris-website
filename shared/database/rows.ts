import type { PGlite } from '@electric-sql/pglite';

type Refusal = {
  readonly message: string;
  readonly code?: string;
  readonly position?: string;
  readonly detail?: string;
  readonly constraint?: string;
  readonly table?: string;
  readonly column?: string;
};

const literal = /'(?<text>(?:[^']|'')+)'/g;
const sentence = (name: string): string => `The ${name.replaceAll('_', ' ')}.`;

const placeOf = ({ position, detail = '' }: Refusal, rows: string): number => {
  if (position) {
    return Number(position) - 1;
  }
  const taken = detail.match(/=\((?<value>.+)\) already/)?.groups?.value;
  const found = [...rows.matchAll(literal)].filter(({ groups: { text = '' } = {} }) =>
    taken ? text.toLowerCase().includes(taken.toLowerCase()) : detail.includes(text),
  );
  const longest = Math.max(...found.map(([text]) => text.length));
  return (taken ? found : found.filter(([text]) => text.length === longest)).at(-1)?.index ?? 0;
};

const reasonFor = async (postgres: PGlite, refusal: Refusal): Promise<string> => {
  const { message, code, detail, constraint = '', table = 'row', column } = refusal;
  const choice = message.match(/for enum (?<type>\w+): "(?<value>.*)"/)?.groups;
  if (choice) {
    const { type = '', value = '' } = choice;
    const { rows } = await postgres.query<{ names: string }>(
      `select array_to_string(enum_range(null::${type}), ', ') as names`,
    );
    return `"${value}" is not a ${type.replaceAll('_', ' ')}. Choose from ${rows[0]?.names}.`;
  }
  if (/^(?:VALUES lists|INSERT has)/.test(message)) {
    return 'This row has a value too many or too few. Compare it with the one above it.';
  }
  if (message.startsWith('syntax error')) {
    return `${message}. Look for a missing comma just before, or a straight quote inside the text: write ’ there.`;
  }
  if (code === '23505') {
    return `This ${table} is already there. ${detail}`;
  }
  if (code === '23502') {
    return `This ${table} needs a ${column}. ${detail}`;
  }
  if (code === '23514') {
    return `${sentence(constraint)} ${detail}`;
  }
  return [message, detail].filter(Boolean).join('. ');
};

export const addRows = async (postgres: PGlite, file: string, rows: string): Promise<void> => {
  try {
    await postgres.exec(rows);
  } catch (cause) {
    if (!(cause instanceof Error)) {
      throw cause;
    }
    const line = rows.slice(0, placeOf(cause, rows)).split('\n').length;
    throw new Error(`${file}:${line}: ${await reasonFor(postgres, cause)}`, { cause });
  }
};
