import { sql } from 'drizzle-orm';
import { expectRefusal } from '../../shared/database/refusal.ts';

expectRefusal([
  {
    row: 'an organization without a year',
    insert: sql`insert into organization (name, position) values ('A', 99)`,
    because: 'organization_must_have_a_year',
  },
  {
    row: 'an organization left before it was joined',
    insert: sql`insert into organization (name, position, joined, departed) values ('A', 99, 2020, 2010)`,
    because: 'organization_must_join_before_leaving',
  },
  {
    row: 'a role without a year',
    insert: sql`insert into role (organization, position, title) values ('Universal Robots', 99, 'A')`,
    because: 'role_must_have_a_year',
  },
  {
    row: 'a role that ends before it starts',
    insert: sql`insert into role (organization, position, title, started, ended) values ('Universal Robots', 99, 'A', 2020, 2010)`,
    because: 'role_must_start_before_ending',
  },
  {
    row: 'a role at an organization that is not listed',
    insert: sql`insert into role (organization, position, title, started) values ('A', 1, 'B', 2020)`,
    because: 'role_organization_organization_name_fk',
  },
]);
