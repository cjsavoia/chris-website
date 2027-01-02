import { sql } from 'drizzle-orm';
import { expectRefusal } from '../../shared/database/refusal.ts';

expectRefusal([
  {
    row: 'an area without a name',
    insert: sql`insert into area (name, within, country, level, part) values (' ', 'A', 'France', 'City', 'Europe')`,
    because: 'area_must_have_a_name',
  },
  {
    row: 'an area that says nothing about where it is',
    insert: sql`insert into area (name, within, country, level, part) values ('A', '', 'France', 'City', 'Europe')`,
    because: 'area_must_be_within_something',
  },
  {
    row: 'an area for everything that is left',
    insert: sql`insert into area (name, within, country, level, part) values ('Other towns', 'Italy', 'Italy', 'Region', 'Europe')`,
    because: 'area_must_not_be_a_catch_all',
  },
  {
    row: 'an area in the United States without its state',
    insert: sql`insert into area (name, within, country, level, part) values ('A', 'United States', 'United States', 'City', 'New England')`,
    because: 'area_in_the_united_states_must_say_its_state',
  },
  {
    row: 'the same town twice',
    insert: sql`insert into town (area, name, latitude, longitude, is_work) values ('Sicily', 'Trapani', 38, 12.5, false)`,
    because: 'town_area_name_pk',
  },
  {
    row: 'a place without a name',
    insert: sql`insert into place (area, name, kind, latitude, longitude, description, copies) values ('Paris', '', 'Sights', 48.9, 2.3, 'Bar', 'Name')`,
    because: 'place_must_have_a_name',
  },
  {
    row: 'a place that is not on Earth',
    insert: sql`insert into place (area, name, kind, latitude, longitude, description, copies) values ('Paris', 'A', 'Sights', 148.9, 2.3, 'Bar', 'Name')`,
    because: 'place_must_be_on_earth',
  },
  {
    row: 'a place in an area that is not listed',
    insert: sql`insert into place (area, name, kind, latitude, longitude, description, copies) values ('A', 'B', 'Sights', 48.9, 2.3, 'Bar', 'Name')`,
    because: 'place_area_area_name_fk',
  },
  {
    row: 'an area in a country that is not listed',
    insert: sql`insert into area (name, within, country, level, part) values ('A', 'B', 'C', 'City', 'Europe')`,
    because: 'area_country_country_name_fk',
  },
  {
    row: 'a place in a neighborhood of another city',
    insert: sql`insert into place (area, name, kind, latitude, longitude, neighborhood, description, copies) values ('Paris', 'A', 'Sights', 48.9, 2.3, 'Federal Hill', 'Bar', 'Name')`,
    because: 'place_must_be_in_a_neighborhood_of_its_area',
  },
  {
    row: 'an open place that does not say what it is',
    insert: sql`insert into place (area, name, kind, latitude, longitude, copies) values ('Paris', 'A', 'Sights', 48.9, 2.3, 'Name')`,
    because: 'place_must_say_what_it_is',
  },
  {
    row: 'a place whose description is a sentence',
    insert: sql`insert into place (area, name, kind, latitude, longitude, description, copies) values ('Paris', 'A', 'Sights', 48.9, 2.3, 'A bar with a view.', 'Name')`,
    because: 'place_description_must_be_one_short_phrase',
  },
  {
    row: 'a place whose description is long',
    insert: sql`insert into place (area, name, kind, latitude, longitude, description, copies) values ('Paris', 'A', 'Sights', 48.9, 2.3, ${'A'.repeat(100)}, 'Name')`,
    because: 'place_description_must_be_one_short_phrase',
  },
  {
    row: 'a place with a street but no town',
    insert: sql`insert into place (area, name, kind, latitude, longitude, description, street, copies) values ('Paris', 'A', 'Sights', 48.9, 2.3, 'Bar', '1 Rue A', 'Address')`,
    because: 'place_street_must_come_with_its_town',
  },
  {
    row: 'a place with an address that copies its name',
    insert: sql`insert into place (area, name, kind, latitude, longitude, description, street, locality, copies) values ('Paris', 'A', 'Sights', 48.9, 2.3, 'Bar', '1 Rue A', '75001 Paris', 'Name')`,
    because: 'place_copies_its_address_when_it_has_one',
  },
  {
    row: 'a place that copies an address it does not have',
    insert: sql`insert into place (area, name, kind, latitude, longitude, description, copies) values ('Paris', 'A', 'Sights', 48.9, 2.3, 'Bar', 'Address')`,
    because: 'place_copies_its_address_when_it_has_one',
  },
  {
    row: 'a bar filed under food',
    insert: sql`insert into place (area, name, kind, latitude, longitude, cuisine, description, copies) values ('Paris', 'A', 'Food', 48.9, 2.3, 'Cocktail bar', 'Cocktail bar', 'Name')`,
    because: 'place_cuisine_must_match_food_or_drinks',
  },
  {
    row: 'a restaurant that does not say what it serves',
    insert: sql`insert into place (area, name, kind, latitude, longitude, description, copies) values ('Paris', 'A', 'Food', 48.9, 2.3, 'Restaurant', 'Name')`,
    because: 'place_cuisine_must_match_food_or_drinks',
  },
  {
    row: 'a place with the name its chain gives a branch',
    insert: sql`insert into place (area, name, kind, latitude, longitude, description, copies) values ('Paris', 'A - Paris', 'Sights', 48.9, 2.3, 'Square', 'Name')`,
    because: 'place_name_must_be_what_people_call_it',
  },
  {
    row: 'the same place twice',
    insert: sql`insert into place (area, name, kind, latitude, longitude, description, copies) values ('Paris', 'Eiffel Tower', 'Sights', 48.9, 2.3, 'Bar', 'Name')`,
    because: 'place_area_name_pk',
  },
]);
