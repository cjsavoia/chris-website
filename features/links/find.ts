type Order = 'newest' | 'alphabetical';

const titleOf = (item: Element): string => item.querySelector('a')?.textContent ?? '';

export const enableFinding = (search: HTMLElement, list: HTMLElement, changed: () => void) => {
  const items = [...list.querySelectorAll('li')];
  const input = search.querySelector('input');
  const topics = [...search.querySelectorAll<HTMLButtonElement>('button[data-topic]')];
  const orderSwitch = search.querySelector('[data-switch="order"]');
  const nothing = document.querySelector<HTMLElement>('.nothing');
  let topic = 'All';
  let order: Order = 'newest';

  const update = () => {
    const words = (input?.value ?? '').toLowerCase().split(/\s+/);
    for (const item of items) {
      const content = `${item.textContent} ${item.dataset.topic}`.toLowerCase();
      const inTopic = topic === 'All' || item.dataset.topic === topic;
      item.hidden = !(inTopic && words.every((word) => content.includes(word)));
    }
    if (nothing) {
      nothing.hidden = items.some((item) => !item.hidden);
    }
    changed();
  };

  input?.addEventListener('input', update);
  for (const button of topics) {
    button.addEventListener('click', () => {
      topic = button.dataset.topic ?? 'All';
      for (const other of topics) {
        other.setAttribute('aria-pressed', String(other === button));
      }
      update();
    });
  }
  orderSwitch?.addEventListener('click', () => {
    order = order === 'newest' ? 'alphabetical' : 'newest';
    orderSwitch.textContent = order === 'newest' ? 'Sort A–Z' : 'Sort by newest';
    list.append(
      ...(order === 'newest'
        ? items
        : items.toSorted((a, b) => titleOf(a).localeCompare(titleOf(b)))),
    );
    update();
  });
  search.hidden = false;
};
