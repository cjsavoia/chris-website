insert into organization (name, position, link, drawing, joined, departed) values
  ('Universal Robots', 1, null, 'universal-robots', 2018, null),
  ('f4 & See It Foundation', 2, 'https://f4andseeit.org', 'foundation', 2025, null),
  (
    'ReAutomated podcast', 3,
    'https://podcasts.apple.com/us/podcast/reautomated-a-podcast-by-universal-robots/id1689103395',
    'reautomated', 2023, null
  ),
  ('LNA Laser Technology', 4, null, 'lna-laser', 2014, 2018),
  ('Associated Press', 5, null, 'associated-press', 2007, 2019),
  ('Worcester Polytechnic Institute', 6, null, 'wpi', 2010, 2014);

insert into role (organization, position, title, started, ended) values
  ('Universal Robots', 1, 'Global Head of UR+ Ecosystem', 2025, null),
  ('Universal Robots', 2, 'Head of Ecosystem - Americas', 2022, 2025),
  ('Universal Robots', 3, 'UR+ Ecosystem Manager', 2020, 2022),
  ('Universal Robots', 4, 'Sales Manager', 2019, 2020),
  ('Universal Robots', 5, 'Product Engineer', 2018, 2019),
  ('f4 & See It Foundation', 1, 'Executive Director', 2025, null),
  ('f4 & See It Foundation', 2, 'Board Member', 2025, null),
  ('f4 & See It Foundation', 3, 'Treasurer', 2025, null),
  ('f4 & See It Foundation', 4, 'Clerk', 2025, null),
  ('ReAutomated podcast', 1, 'Host', 2023, null),
  ('LNA Laser Technology', 1, 'Lead System Engineer', 2014, 2018),
  ('Associated Press', 1, 'Editorial assistant on the sidelines', 2007, 2019),
  ('Worcester Polytechnic Institute', 1, 'Biomedical engineering', 2010, 2014);
