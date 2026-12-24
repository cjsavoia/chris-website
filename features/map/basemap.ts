import type { ExpressionSpecification, MapOptions } from 'maplibre-gl';

type Style = Exclude<MapOptions['style'], string | undefined>;
type Layer = Style['layers'][number];

export const color = (name: string): string =>
  getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim();

export const font = ['Noto Sans Regular'];

const streetLevel = 4;
const source = 'openmaptiles';
const byZoom = (...stops: [zoom: number, value: number][]): ExpressionSpecification => [
  'interpolate',
  ['exponential', 1.6],
  ['zoom'],
  ...stops.flat(),
];

const fill = (id: string, name: string, opacity = 1): Layer => ({
  id,
  type: 'fill',
  source,
  'source-layer': id,
  minzoom: streetLevel,
  paint: { 'fill-color': color(name), 'fill-opacity': opacity },
});

const road = (
  id: string,
  classes: string[],
  name: string,
  minzoom: number,
  width: number,
): Layer => ({
  id,
  type: 'line',
  source,
  'source-layer': 'transportation',
  minzoom,
  filter: ['match', ['get', 'class'], classes, true, false],
  layout: { 'line-cap': 'round', 'line-join': 'round' },
  paint: { 'line-color': color(name), 'line-width': byZoom([minzoom, 0.4], [18, width]) },
});

const placeNames = (id: string, classes: string[], minzoom: number, maxzoom: number): Layer => ({
  id,
  type: 'symbol',
  source,
  'source-layer': 'place',
  minzoom,
  maxzoom,
  filter: ['match', ['get', 'class'], classes, true, false],
  layout: {
    'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']],
    'text-font': font,
    'text-size': byZoom([minzoom, 11], [maxzoom, 16]),
    'text-max-width': 8,
  },
  paint: {
    'text-color': color('color-night-soft'),
    'text-halo-color': color('color-night'),
    'text-halo-width': 1.5,
  },
});

const streetNames: Layer = {
  id: 'street-names',
  type: 'symbol',
  source,
  'source-layer': 'transportation_name',
  minzoom: 14,
  layout: {
    'symbol-placement': 'line',
    'text-field': ['get', 'name'],
    'text-font': font,
    'text-size': 11,
  },
  paint: {
    'text-color': color('color-night-soft'),
    'text-halo-color': color('color-night'),
    'text-halo-width': 1.5,
  },
};

const buildings: Layer = {
  id: 'building',
  type: 'fill-extrusion',
  source,
  'source-layer': 'building',
  minzoom: 13,
  paint: {
    'fill-extrusion-color': color('map-building'),
    'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 6],
    'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
    'fill-extrusion-opacity': 0.85,
    'fill-extrusion-vertical-gradient': true,
  },
};

const borders: Layer = {
  id: 'boundary',
  type: 'line',
  source,
  'source-layer': 'boundary',
  minzoom: streetLevel,
  filter: ['==', ['get', 'admin_level'], 2],
  paint: { 'line-color': color('map-street'), 'line-width': 0.8 },
};

export const basemap = (): Style => ({
  version: 8,
  projection: { type: 'globe' },
  glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
  light: { anchor: 'viewport', color: color('color-night-text'), intensity: 0.4 },
  sources: { [source]: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' } },
  layers: [
    {
      id: 'land',
      type: 'background',
      minzoom: streetLevel,
      paint: { 'background-color': color('color-night') },
    },
    fill('park', 'map-park'),
    fill('water', 'map-water'),
    borders,
    road('streets', ['minor', 'service', 'tertiary'], 'map-street', 12, 14),
    road('main-roads', ['primary', 'secondary', 'trunk'], 'map-road', 8, 14),
    road('motorways', ['motorway'], 'map-road', 5, 16),
    buildings,
    streetNames,
    placeNames('countries', ['country'], 4, 6),
    placeNames('cities', ['city'], 5, 12),
    placeNames('towns', ['town', 'village', 'suburb'], 10, 16),
  ],
});
