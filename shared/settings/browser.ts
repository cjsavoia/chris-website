import { must } from '../must.ts';
import { writeAddress } from './address.ts';
import { enablePanel } from './panel.ts';

const switches = must(document, '.switches', HTMLElement);
const options = [...switches.querySelectorAll('input')];
const isUsual = ({ type, value, defaultValue, defaultChecked }: HTMLInputElement) =>
  type === 'range' ? value === defaultValue : defaultChecked;
const links = [
  ...document.querySelectorAll<HTMLAnchorElement>('a[href^="/"]:not([href*="."], [download])'),
];

const keepBetweenPages = () => {
  for (const link of links) {
    const address = new URL(link.href);
    for (const option of options.filter(({ type, checked }) => type === 'range' || checked)) {
      if (isUsual(option)) {
        address.searchParams.delete(option.name);
      } else {
        address.searchParams.set(option.name, option.value);
      }
    }
    link.href = address.pathname + address.search;
  }
};

switches.addEventListener('change', ({ target }) => {
  if (target instanceof HTMLInputElement) {
    writeAddress(target.name, isUsual(target) ? undefined : target.value);
  }
  keepBetweenPages();
});
keepBetweenPages();

const inHeader = document.querySelector<HTMLElement>('.look');
if (inHeader) {
  enablePanel(inHeader);
}
