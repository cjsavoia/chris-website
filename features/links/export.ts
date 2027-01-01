import { type Html, html } from '../../shared/html.ts';
import { topics } from './tables.ts';

type Bookmark = { readonly title: string; readonly url: string; readonly topic: string };

const folder = (name: string, content: Html): Html => html`
<DT><H3>${name}</H3>
<DL><p>${content}
</DL><p>`;

const inTopic = (links: readonly Bookmark[], topic: string): Html =>
  folder(
    topic,
    html`${links
      .filter((link) => link.topic === topic)
      .map(
        ({ url, title }) => html`
<DT><A HREF="${url}">${title}</A>`,
      )}`,
  );

export const bookmarksFile = (
  links: readonly Bookmark[],
): Html => html`<!DOCTYPE NETSCAPE-Bookmark-file-1>
<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">
<TITLE>Bookmarks</TITLE>
<H1>Bookmarks</H1>
<DL><p>${folder('Bookmarks by Chris Savoia', html`${topics.map((topic) => inTopic(links, topic))}`)}
</DL><p>
`;
