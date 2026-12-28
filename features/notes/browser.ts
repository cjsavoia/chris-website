const finder = document.querySelector<HTMLElement>('.notes-finder');
const search = finder?.querySelector<HTMLInputElement>('[type="search"]');
const all = finder?.querySelector<HTMLInputElement>('[type="radio"][value=""]');
const status = finder?.querySelector('[role="status"]');

const items = [...document.querySelectorAll<HTMLElement>('.notes-list > li')].map((element) => ({
  element,
  topic: element.dataset.topic,
  text: element.dataset.text ?? '',
}));

const showFound = () => {
  const topic = finder?.querySelector<HTMLInputElement>(':checked')?.value;
  const words = search?.value.toLowerCase().split(/\s+/) ?? [];
  let found = 0;
  for (const item of items) {
    const matches =
      (!topic || item.topic === topic) && words.every((word) => item.text.includes(word));
    item.element.hidden = !matches;
    found += Number(matches);
  }
  if (status) {
    status.textContent = found === 0 ? 'No notes match.' : '';
  }
};

const showLinked = () => {
  const linked = document.getElementById(location.hash.slice(1));
  if (linked?.hidden && search && all) {
    search.value = '';
    all.checked = true;
    showFound();
    linked.scrollIntoView();
  }
};

if (finder) {
  finder.hidden = false;
  finder.addEventListener('input', showFound);
  showFound();
  addEventListener('hashchange', showLinked);
}
