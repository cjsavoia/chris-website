import { firstChoice } from './opening.ts';

const choice = firstChoice();
for (const value of choice ? [choice.tool, choice.style] : []) {
  const option = document.querySelector<HTMLInputElement>(`.switches [value="${value}"]`);
  if (option) {
    option.checked = true;
  }
}
