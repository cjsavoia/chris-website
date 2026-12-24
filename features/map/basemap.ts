import type { ExpressionSpecification, MapOptions } from 'maplibre-gl';

type Style = Exclude<MapOptions['style'], string | undefined>;
type Layer = Style['layers'][number];

export const color = (name: string): string =>
  getComputedStyle(document.documentElement).getPropertyValue(`--map-${name}`);

export const font = ['Noto Sans Regular'];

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
  paint: { 'fill-color': color(name), 'fill-opacity': opacity },
});

const road = (id: string, classes: string[], minzoom: number, width: number): Layer => ({
  id,
  type: 'line',
  source,
  'source-layer': 'transportation',
  minzoom,
  filter: ['match', ['get', 'class'], classes, true, false],
  layout: { 'line-cap': 'round', 'line-join': 'round' },
  paint: { 'line-color': color('road'), 'line-width': byZoom([minzoom, 0.4], [18, width]) },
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
    'text-color': color('label'),
    'text-halo-color': color('land'),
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
    'text-color': color('label'),
    'text-halo-color': color('land'),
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
    'fill-extrusion-color': color('building'),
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
  filter: ['==', ['get', 'admin_level'], 2],
  paint: { 'line-color': color('road'), 'line-width': 0.8 },
};

export const basemap = (): Style => ({
  version: 8,
  projection: { type: 'globe' },
  glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
  light: { anchor: 'viewport', color: color('light'), intensity: 0.35 },
  sky: {
    'sky-color': color('space'),
    'horizon-color': color('glow'),
    'fog-color': color('land'),
    'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 0.8, 6, 0],
  },
  sources: { [source]: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' } },
  layers: [
    { id: 'land', type: 'background', paint: { 'background-color': color('land') } },
    fill('park', 'park', 0.6),
    fill('water', 'water'),
    borders,
    road('streets', ['minor', 'service', 'tertiary'], 12, 14),
    road('main-roads', ['primary', 'secondary', 'trunk'], 8, 20),
    road('motorways', ['motorway'], 5, 24),
    buildings,
    streetNames,
    placeNames('countries', ['country'], 1, 5),
    placeNames('cities', ['city'], 4, 12),
    placeNames('towns', ['town', 'village', 'suburb'], 10, 16),
  ],
});
