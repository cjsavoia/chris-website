# Bookmarks

## Add a link

Add a row to `features/links/content.sql`: its title, its topic, the name of its drawing, a one-sentence
summary and its address. The page keeps the order of the rows, so put it near its neighbors. Postgres
refuses an address that isn't `https` or that carries a tracking code, and a summary that runs long.

The drawing is `features/links/images/<name>.svg`: one path of straight lines, 400 by 300, with a title that
says what it shows. The laser etches the lines in the order they come.
