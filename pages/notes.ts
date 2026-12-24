import { notes } from '../features/notes/view.ts';
import type { Page } from '../shared/page.ts';

export const page: Page = {
  title: 'Notes · Chris Savoia',
  description: 'Short thoughts from Chris Savoia, with links and excerpts.',
  main: notes,
  scripts: ['steel', 'notes'],
};
