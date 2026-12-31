import { must } from '../../shared/must.ts';
import { firstChoice } from './opening.ts';

for (const value of Object.values(firstChoice())) {
  must(document, `.switches [value="${value}"]`, HTMLInputElement).checked = true;
}
