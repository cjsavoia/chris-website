import { readAddress } from './address.ts';

for (const option of document.querySelectorAll<HTMLInputElement>('.switches input')) {
  option.checked = option.defaultChecked;
}
for (const option of document.querySelectorAll<HTMLInputElement>('.switches input')) {
  if (option.value === readAddress(option.name)) {
    option.checked = true;
  }
}
