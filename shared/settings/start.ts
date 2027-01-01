import { readAddress } from './address.ts';

const options = document.querySelectorAll<HTMLInputElement>('.switches [type="radio"]');
for (const option of options) {
  option.checked = option.defaultChecked;
}
for (const option of options) {
  if (option.value === readAddress(option.name)) {
    option.checked = true;
  }
}
for (const slider of document.querySelectorAll<HTMLInputElement>('.switches [type="range"]')) {
  slider.value = readAddress(slider.name) ?? slider.defaultValue;
}
