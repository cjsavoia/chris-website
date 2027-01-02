# The settings

Every page has them at the top right, and a page with a search bar has them in there. `shared/settings/settings.ts` describes
each one, in the order they appear. The first option is the usual one:

```ts
const settings = {
  view: choice('View', option('dark', 'Scan, dark', moon), option('light', 'Drawing, light', sun)),
  tool: choice('Tool', option('laser', 'Laser'), option('gripper', 'Gripper')),
  speed: slider('Speed', { from: 0, to: 100, step: 5, usual: 100 }),
};
```

The switches, the address and the types all follow from that. The address keeps the settings that were changed, such as
`/bookmarks?layout=grid&view=light&topic=space`, so a refresh, a shared link or the next page looks the same. Nothing is
stored. `shared/settings/start.ts` asks the browser to wait for it before painting, so the page doesn't change color as
it loads.

What does the work is in `settings/`. Like `robot/`, it knows nothing about this site, and a lint rule keeps it that way:

| File          | What it does                                                |
| ------------- | ----------------------------------------------------------- |
| `settings.ts` | What a setting is made of: `choice`, `option` and `slider`  |
| `view.ts`     | Draws a switch for each one                                 |
| `switches.ts` | Tells a page what is chosen, and when that changes          |
| `remember.ts` | Keeps the changed settings in the address, and in the links |
| `address.ts`  | Reads and writes one name in the address                    |
| `panel.ts`    | Opens and closes the panel they are in                      |
