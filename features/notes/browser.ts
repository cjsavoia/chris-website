const filter = document.querySelector<HTMLFieldSetElement>('.notes-filter');
const items = document.querySelectorAll<HTMLElement>('.notes-list > li');

const showChosen = () => {
  const topic = filter?.querySelector<HTMLInputElement>(':checked')?.value;
  for (const item of items) {
    item.hidden = Boolean(topic) && item.dataset.topic !== topic;
  }
};

if (filter) {
  filter.hidden = false;
  filter.addEventListener('change', showChosen);
  showChosen();
}
