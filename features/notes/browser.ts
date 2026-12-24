const filter = document.querySelector<HTMLFieldSetElement>('.notes-filter');
const items = document.querySelectorAll<HTMLElement>('.notes-list > li');

const showChosen = () => {
  const topic = filter?.querySelector<HTMLInputElement>(':checked')?.value;
  for (const item of items) {
    item.hidden = Boolean(topic) && item.dataset.topic !== topic;
  }
};

const showLinked = () => {
  const linked = document.getElementById(location.hash.slice(1));
  const all = filter?.querySelector<HTMLInputElement>('[value=""]');
  if (linked?.hidden && all) {
    all.checked = true;
    showChosen();
    linked.scrollIntoView();
  }
};

if (filter) {
  filter.hidden = false;
  filter.addEventListener('change', showChosen);
  showChosen();
  addEventListener('hashchange', showLinked);
}
