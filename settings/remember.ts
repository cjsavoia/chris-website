import { readAddress, writeAddress } from './address.ts';

const links = 'a[href^="/"]:not([href*="."], [download])';

const inputsIn = (holder: HTMLElement) => [...holder.querySelectorAll('input')];

const isUsual = ({ type, value, defaultValue, defaultChecked }: HTMLInputElement) =>
  type === 'range' ? value === defaultValue : defaultChecked;

export const startFromAddress = (holder: HTMLElement): void => {
  const inputs = inputsIn(holder);
  const options = inputs.filter(({ type }) => type === 'radio');
  for (const option of options) {
    option.checked = option.defaultChecked;
  }
  for (const option of options) {
    if (option.value === readAddress(option.name)) {
      option.checked = true;
    }
  }
  for (const slider of inputs.filter(({ type }) => type === 'range')) {
    slider.value = readAddress(slider.name) ?? slider.defaultValue;
  }
};

export const keepInAddress = (holder: HTMLElement): void => {
  const inputs = inputsIn(holder);

  const keepBetweenPages = () => {
    for (const link of document.querySelectorAll<HTMLAnchorElement>(links)) {
      const address = new URL(link.href);
      for (const input of inputs.filter(({ type, checked }) => type === 'range' || checked)) {
        if (isUsual(input)) {
          address.searchParams.delete(input.name);
        } else {
          address.searchParams.set(input.name, input.value);
        }
      }
      link.href = address.pathname + address.search + address.hash;
    }
  };

  holder.addEventListener('change', ({ target }) => {
    if (target instanceof HTMLInputElement) {
      writeAddress(target.name, isUsual(target) ? undefined : target.value);
    }
    keepBetweenPages();
  });
  keepBetweenPages();
};
