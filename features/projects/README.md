# Projects

## Add a website

Add a row to `features/projects/content.sql`: its name, the name of its drawing, a one-sentence summary and its
address. The page keeps the order of the rows. The drawing goes in `features/projects/images/` and follows the
same rules as a link's. The tests read the rows, so they cover the new website without a change.
