import { must } from '../must.ts';
import { writeAddress } from './address.ts';
import { enablePanel } from './panel.ts';

const switches = must(document, '.switches', HTMLElement);
const options = [...switches.querySelectorAll('input')];
const links = [...document.querySelectorAll<HTMLAnchorElement>('a[href^="/"]:not([href*="."])')];

const keepBetweenPages = () => {
  for (const link of links) {
    const address = new URL(link.href);
    for (const { name, value, checked, defaultChecked } of options) {
      if (checked && defaultChecked) {
        address.searchParams.delete(name);
      } else if (checked) {
        address.searchParams.set(name, value);
      }
    }
    link.href = address.pathname + address.search;
  }
};

switches.addEventListener('change', ({ target }) => {
  if (target instanceof HTMLInputElement) {
    writeAddress(target.name, target.defaultChecked ? undefined : target.value);
  }
  keepBetweenPages();
});
keepBetweenPages();

const inHeader = document.querySelector<HTMLElement>('.look');
if (inHeader) {
  enablePanel(inHeader);
}
