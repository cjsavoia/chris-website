import { sql } from 'drizzle-orm';
import { type AnyPgColumn, type CheckBuilder, check } from 'drizzle-orm/pg-core';

export const shareableLink = (name: string, column: AnyPgColumn): CheckBuilder[] => [
  check(
    `${name}_must_be_a_whole_address`,
    sql`${column} ~* '^https?://[^\\s/?#]+\\.[a-z]{2,}([/?#]\\S*)?$'`,
  ),
  check(`${name}_must_start_with_https`, sql`${column} ~ '^https://'`),
  check(`${name}_must_not_carry_a_tracking_code`, sql`${column} !~ '[?&](utm_|mc_|fbclid|gclid)'`),
];

export const tidyText = (name: string, column: AnyPgColumn): CheckBuilder[] => [
  check(`${name}_must_not_be_empty`, sql`${column} ~ '\\S'`),
  check(`${name}_must_not_have_extra_spaces`, sql`${column} !~ '^\\s|\\s$|\\s\\s'`),
  check(`${name}_must_have_curly_quotes`, sql`${column} !~ '["'']'`),
];

export const shortSentence = (name: string, column: AnyPgColumn): CheckBuilder[] => [
  ...tidyText(name, column),
  check(`${name}_must_be_10_to_90_letters_and_a_period`, sql`${column} ~ '^.{10,90}\\.$'`),
];

export const fileName = (name: string, column: AnyPgColumn): CheckBuilder =>
  check(`${name}_must_be_small_letters_digits_and_dashes`, sql`${column} ~ '^[a-z0-9-]+$'`);
