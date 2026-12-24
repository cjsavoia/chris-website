import type {
  ExpressionSpecification,
  GeoJSONSource,
  Map as MapView,
  PointLike,
} from 'maplibre-gl';
import { color, font } from './basemap.ts';
import { type PlaceItem, placeItems } from './listing.ts';

type Features = Exclude<Parameters<GeoJSONSource['setData']>[0], string>;

const source = 'places';
const lights = 'place-lights';
const chosen = ['chosen-glow', 'chosen'] as const;
const fingertip = 18;

const placeData = (places: readonly PlaceItem[]): Features => ({
  type: 'FeatureCollection',
  features: places.map(({ id, name, rating, at }) => ({
    type: 'Feature',
    properties: { id, name, rating },
    geometry: { type: 'Point', coordinates: at },
  })),
});

const isPlace = (id: string): ExpressionSpecification => ['==', ['get', 'id'], id];

const brighter = (dimmest: number, perStar: number): ExpressionSpecification => [
  'interpolate',
  ['linear'],
  ['zoom'],
  1,
  ['+', dimmest, ['*', perStar, ['get', 'rating']]],
  6,
  ['*', 1.6, ['+', dimmest, ['*', perStar, ['get', 'rating']]]],
  14,
  ['*', 3, ['+', dimmest, ['*', perStar, ['get', 'rating']]]],
];

const circle = { type: 'circle', source } as const;

export const drawPlaces = (map: MapView, places: readonly PlaceItem[]): void => {
  map.addSource(source, { type: 'geojson', data: placeData(places) });
  map.addLayer({
    ...circle,
    id: 'place-glow',
    paint: {
      'circle-color': color('color-beam'),
      'circle-radius': brighter(6, 2.6),
      'circle-blur': 1,
      'circle-opacity': ['+', 0.3, ['*', 0.12, ['get', 'rating']]],
    },
  });
  map.addLayer({
    ...circle,
    id: lights,
    paint: { 'circle-color': color('color-night-text'), 'circle-radius': brighter(1.5, 0.35) },
  });
  map.addLayer({
    ...circle,
    id: chosen[0],
    filter: isPlace(''),
    paint: {
      'circle-color': color('color-beam'),
      'circle-radius': 40,
      'circle-blur': 1,
      'circle-opacity': 0.7,
    },
  });
  map.addLayer({
    ...circle,
    id: chosen[1],
    filter: isPlace(''),
    paint: { 'circle-color': '#ffffff', 'circle-radius': 7 },
  });
  map.addLayer({
    id: 'place-names',
    type: 'symbol',
    source,
    minzoom: 3,
    layout: {
      'symbol-sort-key': ['-', ['get', 'rating']],
      'text-field': ['concat', ['get', 'name'], '\n', ['slice', '★★★★★', 0, ['get', 'rating']]],
      'text-font': font,
      'text-size': 13,
      'text-anchor': 'top',
      'text-offset': [0, 0.8],
      'text-max-width': 11,
    },
    paint: {
      'text-color': color('color-night-text'),
      'text-halo-color': color('color-night'),
      'text-halo-width': 1.5,
    },
  });
};

export const showPlaces = (map: MapView, places: readonly PlaceItem[]): void => {
  void map.getSource<GeoJSONSource>(source)?.setData(placeData(places));
};

export const lightUp = (map: MapView, id: string): void => {
  for (const layer of chosen) {
    if (map.getLayer(layer)) {
      map.setFilter(layer, isPlace(id));
    }
  }
};

export const placesUnder = (map: MapView, { x, y }: { x: number; y: number }): PlaceItem[] => {
  const area: [PointLike, PointLike] = [
    [x - fingertip, y - fingertip],
    [x + fingertip, y + fingertip],
  ];
  const found = new Set(
    map.queryRenderedFeatures(area, { layers: [lights] }).map(({ properties }) => properties.id),
  );
  return placeItems.filter(({ id }) => found.has(id));
};
