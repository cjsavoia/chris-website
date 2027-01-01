import type { Html } from '../shared/html.ts';

type Face = string | Html;
type Option<Value extends string> = {
  readonly value: Value;
  readonly name: string;
  readonly face: Face;
};
export type Choice<Value extends string = string> = {
  readonly kind: 'choice';
  readonly name: string;
  readonly options: readonly [Option<Value>, ...Option<Value>[]];
};
export type Slider = {
  readonly kind: 'slider';
  readonly name: string;
  readonly from: number;
  readonly to: number;
  readonly step: number;
  readonly usual: number;
};
export type Settings = Readonly<Record<string, Choice | Slider>>;
export type Values<All extends Settings> = {
  readonly [Name in keyof All]: All[Name] extends Choice<infer Value> ? Value : number;
};

export const option = <Value extends string>(
  value: Value,
  name: string,
  face: Face = name,
): Option<Value> => ({ value, name, face });

export const choice = <Value extends string>(
  name: string,
  ...options: Choice<Value>['options']
): Choice<Value> => ({ kind: 'choice', name, options });

export const slider = (name: string, range: Omit<Slider, 'kind' | 'name'>): Slider => ({
  kind: 'slider',
  name,
  ...range,
});

export const valuesOf = <All extends Settings>(
  settings: All,
  read: (setting: Choice | Slider, id: string) => string | number,
): Values<All> =>
  Object.fromEntries(
    Object.entries(settings).map(([id, setting]) => [id, read(setting, id)]),
  ) as Values<All>;

export const usualOf = (setting: Choice | Slider): string | number =>
  setting.kind === 'choice' ? setting.options[0].value : setting.usual;
