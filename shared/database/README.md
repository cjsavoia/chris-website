# The database

The site's content lives in PostgreSQL, and each feature owns its part:

| File          | What it holds                                                                |
| ------------- | ---------------------------------------------------------------------------- |
| `tables.ts`   | The tables, in [Drizzle](https://orm.drizzle.team), and what a row must obey |
| `content.sql` | The rows                                                                     |

The build starts a real Postgres inside Node with [PGlite](https://pglite.dev), creates the tables and
adds the rows. A feature imports `database` from `shared/database/database.ts` and asks for what its page
needs. There is no server to reach and no password to leak, so every build works the same on a laptop, on
GitHub and on Cloudflare. The types come from the tables, so renaming a column stops the type check
wherever the old name is still used.

Every build starts from nothing and creates the tables as `tables.ts` describes them, so there are no migrations.
A hosted Postgres would need them, and another driver in `shared/database/database.ts`.

When a row breaks a rule, the build stops with the file, the line and what to fix. The sentence comes from the name of the
rule, so a new rule in any `tables.ts` explains itself.
