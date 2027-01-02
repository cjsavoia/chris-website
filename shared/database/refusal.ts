import { expect, test } from '@playwright/test';
import type { SQL } from 'drizzle-orm';
import { database } from './database.ts';

type Refused = { readonly row: string; readonly insert: SQL; readonly because: string };

export const expectRefusal = (refused: readonly Refused[]) => {
  for (const { row, insert, because } of refused) {
    test(`the database refuses ${row}`, async () => {
      await expect(database.execute(insert)).rejects.toMatchObject({
        cause: { constraint: because },
      });
    });
  }
};
