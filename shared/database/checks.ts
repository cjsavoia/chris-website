import { sql } from 'drizzle-orm';
import { type AnyPgColumn, type CheckBuilder, check } from 'drizzle-orm/pg-core';

export const shareableLink = (name: string, column: AnyPgColumn): CheckBuilder[] => [
  check(`${name}_must_start_with_https`, sql`${column} ~ '^https://'`),
  check(`${name}_must_not_carry_a_tracking_code`, sql`${column} !~ '[?&](utm_|mc_|fbclid|gclid)'`),
];
