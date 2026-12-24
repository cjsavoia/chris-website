insert into topic (id, name) values
  ('ai', 'AI'),
  ('robotics', 'Robotics'),
  ('electronics', 'Electronics'),
  ('space', 'Space'),
  ('physics', 'Physics'),
  ('writing', 'Writing'),
  ('cars', 'Cars'),
  ('money', 'Money'),
  ('puzzles', 'Puzzles'),
  ('tools', 'Tools');

insert into link (url, title, author, summary, excerpt, original) values
  (
    'https://github.com/mattpocock/skills',
    'Skills For Real Engineers',
    'Matt Pocock',
    'A set of small instruction files that teach a coding agent good engineering habits. Each one answers a common failure: the agent misunderstands the request, talks too much, writes code that does not work, or lets the design rot. The fixes are detailed questions before the work, a shared glossary, tests written first, and regular attention to how the code is structured.',
    null,
    'My agent skills that I use every day to do real engineering - not vibe coding.

Developing real applications is hard. Approaches like GSD, BMAD, and Spec-Kit try to help by owning
the process. But while doing so, they take away your control and make bugs in the process hard to
resolve.

These skills are designed to be small, easy to adapt, and composable. They work with any model.
They''re based on decades of engineering experience. Hack around with them. Make them your own. Enjoy.'
  ),
  (
    'https://www.feynmanlectures.caltech.edu/I_01.html#Ch1-S1',
    'Atoms in Motion',
    'Richard Feynman, The Feynman Lectures on Physics',
    'The opening physics lecture on why everything is made of atoms. Particles that always jiggle, attract when a little apart and repel when squeezed are enough to explain heat, pressure, ice, steam, evaporation, dissolving salt and burning. Every law is an approximation, and experiment decides which ones survive.',
    'The test of all knowledge is experiment.',
    null
  ),
  (
    'https://totalrealreturns.com/s/FXAIX,SCHD,QQQM,SSO?start=2008-12-15',
    'FXAIX vs. SCHD vs. QQQM vs. SSO Stock Chart',
    'Total Real Returns',
    'A chart that compares index funds and exchange-traded funds by what an investor really kept, with dividends reinvested and inflation removed. It also shows yearly returns, rolling returns and the worst drops for an S&P 500 fund, a dividend fund, a NASDAQ 100 fund and a leveraged S&P 500 fund.',
    null,
    null
  ),
  (
    'https://fast.com',
    'Internet speed test',
    'Netflix',
    'A one-page internet speed test from Netflix. It downloads from Netflix servers to estimate the connection speed, and can also show upload speed and how much latency grows while the connection is busy.',
    null,
    null
  ),
  (
    'https://raw.org/book/control-theory/introduction-to-pid-controllers/',
    'Introduction to PID Controllers',
    'Robert Eisele',
    'An introduction to the feedback controller used in robots, motors and thermostats. It corrects a system from its present error, its accumulated error and how fast the error changes. The page covers the math, the version a computer runs at fixed intervals, how to tune the three gains, integral windup, and examples with a heater and a car''s steering.',
    null,
    null
  ),
  (
    'https://ruwix.com/the-rubiks-cube/how-to-solve-the-rubiks-cube-beginners-method/',
    'How to Solve a Rubik''s Cube',
    'Ruwix',
    'A beginner''s method for solving the 3x3 Rubik''s Cube one layer at a time. Seven steps go from the white cross to the last yellow corners, each with a short sequence of turns to memorize that leaves the solved pieces in place.',
    null,
    null
  ),
  (
    'https://learningtheartofelectronics.com',
    'Learning the Art of Electronics',
    'Thomas C. Hayes and David Abrams',
    'The companion site to a hands-on electronics textbook made of labs. Readers build and test circuits, starting with analog work such as a radio and an op amp made of transistors, then logic gates and programmable logic, and finally a microcontroller. It needs no background and little math.',
    null,
    null
  ),
  (
    'https://www.howacarworks.com/basics',
    'How a Car Works: Basics',
    'Alex Muir',
    'Illustrated articles that explain a car one system at a time: engine, ignition, fuel, cooling, clutch, gearbox, brakes, steering, suspension and electrics.',
    null,
    null
  ),
  (
    'https://www.nasaspaceflight.com/',
    'NASASpaceflight',
    'Space news',
    'Independent news on rockets and spacecraft. It follows launches, test flights and hardware from SpaceX, NASA, Blue Origin and companies in Europe, Russia and China.',
    null,
    null
  ),
  (
    'https://spacecraft.ssl.umd.edu/akins_laws.html',
    'Akin''s Laws of Spacecraft Design',
    'David Akin',
    'A numbered list of rules of thumb for designing spacecraft, collected by a professor for a senior design class. They cover working from numbers, iterating on a design, sticking to requirements, distrusting old analysis, realistic schedules and presenting the work well.',
    'Engineering is done with numbers. Analysis without numbers is only an opinion.',
    null
  ),
  (
    'https://docs.ankiweb.net/manual/getting-started',
    'Getting Started with Anki',
    'Anki Manual',
    'The starting guide for Anki, a flashcard program that schedules each card for review just before it would be forgotten. It explains cards, decks, notes and card types, and argues that making a deck teaches more than downloading one.',
    null,
    null
  ),
  (
    'https://owl.purdue.edu/owl/subject_specific_writing/journalism_and_journalistic_writing/ap_style.html',
    'Associated Press Style',
    'Purdue Online Writing Lab',
    'A short guide to the style rules American newsrooms follow so that many writers read as one. It covers abbreviations, addresses, ages, dates, datelines, numbers, punctuation, state names and titles, and is based on the 2012 AP Stylebook.',
    null,
    null
  ),
  (
    'https://stitch.google.com/docs/design-md/overview',
    'What is DESIGN.md?',
    'Google Stitch',
    'An open file format that describes a design system to people and coding agents. Exact values for color, type, spacing and motion sit next to plain writing that explains how to use them, so an agent can build screens that match.',
    null,
    null
  );

insert into note (id, added, topic, words, link) values
  (
    'matt-pocock-skills',
    '2026-12-23 18:24 America/New_York',
    'ai',
    'One of the things I use in my builds. They''re small and you can change them. Try grill-me, where the agent asks you questions about your plan until everything is decided.',
    'https://github.com/mattpocock/skills'
  ),
  (
    'meta-on-ai',
    '2026-12-23 18:24 America/New_York',
    'ai',
    'The meta on AI is changing quickly.',
    null
  ),
  (
    'feynman-atoms-in-motion',
    '2026-12-23 21:11 America/New_York',
    'physics',
    'He takes a drop of water and keeps magnifying it until you can see the atoms. Then he uses that same picture to explain ice, steam, and why blowing on soup cools it.',
    'https://www.feynmanlectures.caltech.edu/I_01.html#Ch1-S1'
  ),
  (
    'total-real-returns',
    '2026-12-23 21:11 America/New_York',
    'money',
    'Four funds with inflation taken out and dividends reinvested, which looks pretty different from a normal price chart. SSO is the leveraged one, so look at the drawdowns too. It only goes back to October 2020 because that''s when QQQM started.',
    'https://totalrealreturns.com/s/FXAIX,SCHD,QQQM,SSO?start=2008-12-15'
  ),
  (
    'fast',
    '2026-12-23 21:12 America/New_York',
    'tools',
    'Quick speed test from Netflix with no ads. Click "Show more info" for upload and latency. If loaded latency is a lot higher than unloaded, that''s why calls stutter on a fast connection.',
    'https://fast.com'
  ),
  (
    'pid-controllers',
    '2026-12-23 21:12 America/New_York',
    'robotics',
    'P looks at the error now, I adds up the past error, D looks at how fast it''s changing. The part on windup is worth reading. That''s when the actuator is already maxed out and the integral keeps growing. There''s a short JavaScript version at the end.',
    'https://raw.org/book/control-theory/introduction-to-pid-controllers/'
  ),
  (
    'rubiks-cube',
    '2026-12-23 21:12 America/New_York',
    'puzzles',
    'Seven steps, one layer at a time, and only a few move sequences to memorize. In the last step it looks like you wrecked the cube. Keep going and it comes back.',
    'https://ruwix.com/the-rubiks-cube/how-to-solve-the-rubiks-cube-beginners-method/'
  ),
  (
    'art-of-electronics',
    '2026-12-23 21:15 America/New_York',
    'electronics',
    'My bible for some years, and it taught me so much electronics. Every session is a lab, so you build the circuit right after you read about it. You make a radio in chapter 3 and an op amp out of transistors in chapter 5.',
    'https://learningtheartofelectronics.com'
  ),
  (
    'how-a-car-works',
    '2026-12-23 21:16 America/New_York',
    'cars',
    'Awesome set of 24 articles that go through a car one system at a time, like the clutch, brakes, steering and suspension. Carburetors are in there too. The ones on the engine are a good place to start.',
    'https://www.howacarworks.com/basics'
  ),
  (
    'nasaspaceflight',
    '2026-12-23 21:16 America/New_York',
    'space',
    'My favorite non major blog. It isn''t run by NASA. They follow the hardware closely, down to which Starship booster is being tested.',
    'https://www.nasaspaceflight.com/'
  ),
  (
    'akins-laws',
    '2026-12-23 21:17 America/New_York',
    'space',
    'Incredible spacecraft wisdom, and most of it holds for anything you build. Number 15 is about interfaces, which is where a design gets better and also where it gets screwed up.',
    'https://spacecraft.ssl.umd.edu/akins_laws.html'
  ),
  (
    'anki',
    '2026-12-23 21:19 America/New_York',
    'tools',
    'Great learning tool. You rate how well you remembered each card and that sets when you see it again. Read the part about why making your own deck teaches you more than downloading one.',
    'https://docs.ankiweb.net/manual/getting-started'
  ),
  (
    'ap-style',
    '2026-12-23 21:24 America/New_York',
    'writing',
    'Good free synopsis of the AP Stylebook. Covers numbers, dates, titles and datelines. It''s based on the 2012 edition, so check the current book for anything newer.',
    'https://owl.purdue.edu/owl/subject_specific_writing/journalism_and_journalistic_writing/ap_style.html'
  ),
  (
    'design-md',
    '2026-12-23 21:54 America/New_York',
    'ai',
    'One plain text file that tells an agent what your design should look like. The exact colors, type and spacing go in as values, and the writing around them says what each one is for. The do''s and don''ts section is a good idea.',
    'https://stitch.google.com/docs/design-md/overview'
  );
