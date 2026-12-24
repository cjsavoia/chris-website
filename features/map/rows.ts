const step = 60;
const more = document.querySelector<HTMLElement>('.map-more');
let rows: readonly HTMLElement[] = [];

const showMore = (): void => {
  const waiting = rows.filter(({ hidden }) => hidden);
  for (const row of waiting.slice(0, step)) {
    row.hidden = false;
  }
  if (more) {
    more.hidden = waiting.length <= step;
  }
};

export const showRows = (results: readonly HTMLElement[]): void => {
  rows = results;
  showMore();
};

more?.addEventListener('click', showMore);
