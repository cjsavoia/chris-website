import {
  type Choice,
  type Settings,
  type Slider,
  usualOf,
  type Values,
  valuesOf,
} from './settings.ts';

const valueIn = (holder: HTMLElement, setting: Choice | Slider, id: string): string | number => {
  const inputs = [...holder.querySelectorAll<HTMLInputElement>(`[name="${id}"]`)];
  if (setting.kind === 'slider') {
    return inputs[0]?.valueAsNumber ?? setting.usual;
  }
  return inputs.find(({ checked }) => checked)?.value ?? usualOf(setting);
};

export const createSwitches = <All extends Settings>(settings: All, holder: HTMLElement) => {
  const chosen = (): Values<All> =>
    valuesOf(settings, (setting, id) => valueIn(holder, setting, id));
  return {
    usual: valuesOf(settings, usualOf),
    chosen,
    whenChosen: (act: (values: Values<All>) => void): void =>
      holder.addEventListener('input', () => act(chosen())),
  };
};
