# Bookmarks

## Add a link

1. Add a row to `features/links/content.sql`, near its neighbors, because the page keeps the order of the rows:

   ```sql
   (
     'Coding Machines', 'Stories', 'coding-machines',
     'A short story about programmers who find strange code in their compiler.',
     'https://www.teamten.com/lawrence/writings/coding-machines/'
   ),
   ```

   That is the title, the topic, the name of the drawing, the summary and the address.

2. Add the drawing as `features/links/images/<name>.svg`.
3. Run `npm run check`.

The rules for a row are in `tables.ts`. When a row breaks one, the build stops and says where and why:

```
features/links/content.sql:123: "Story" is not a link topic. Choose from AI, Engineering, Space, Learning, Puzzles, Stories.
```

It also refuses a link that is already there, a summary that runs long and an address with a tracking code.
`tables.spec.ts` tries every mistake.

For a new topic, add it to `topics` in `tables.ts`.

The drawing is one path of straight lines, 400 by 300, with a title that says what it shows. The laser etches the
lines in the order they come.
