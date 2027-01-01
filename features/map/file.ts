import { html } from '../../shared/html.ts';
import type { Group } from './groups.ts';

export const fileOf = ({ name, places }: Group): string =>
  html`<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>${name}</name>${places.map(
    (one) => html`
<Placemark><name>${one.name}</name><description>${[
      [one.cuisine ?? one.kind, one.town ?? one.area].join(' · '),
      ...(one.closed ? ['Closed for good'] : []),
      ...(one.note ? [one.note] : []),
    ].join(
      '\n',
    )}</description><Point><coordinates>${`${one.longitude},${one.latitude}`}</coordinates></Point></Placemark>`,
  )}
</Document></kml>
`.markup;
