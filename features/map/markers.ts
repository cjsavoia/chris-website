import type { ExpressionSpecification, GeoJSONSource, LngLat, Map as MapView } from 'maplibre-gl';
import { color, font } from './basemap.ts';
import { shortestFlight } from './flights.ts';
import { type PlaceItem, placeItems } from './listing.ts';

type Features = Exclude<Parameters<GeoJSONSource['setData']>[0], string>;

export const placesSource = 'places';
const dots = 'place-dots';
const groups = 'place-groups';
const isGroup: ExpressionSpecification = ['has', 'point_count'];

export const placeData = (places: readonly PlaceItem[]): Features => ({
  type: 'FeatureCollection',
  features: places.map(({ id, kind, at }) => ({
    type: 'Feature',
    properties: { id, kind },
    geometry: { type: 'Point', coordinates: at },
  })),
});

const home = placeItems.find(({ id }) => id === 'boston');

export const flightData = (places: readonly PlaceItem[]): Features => ({
  type: 'FeatureCollection',
  features: places
    .filter((place) => home && place !== home)
    .map(({ at }) => ({
      type: 'Feature',
      properties: {},
      geometry: { type: 'LineString', coordinates: shortestFlight(home?.at ?? at, at) },
    })),
});

export const flightsSource = 'flights';

const drawFlights = (map: MapView, places: readonly PlaceItem[]): void => {
  map.addSource(flightsSource, { type: 'geojson', data: flightData(places) });
  const line = { type: 'line', source: flightsSource, maxzoom: 9 } as const;
  map.addLayer({
    ...line,
    id: 'flight-glow',
    paint: { 'line-color': color('glow'), 'line-width': 5, 'line-blur': 5, 'line-opacity': 0.3 },
  });
  map.addLayer({
    ...line,
    id: 'flights',
    paint: { 'line-color': color('accent'), 'line-width': 0.8, 'line-opacity': 0.7 },
  });
};

export const drawPlaces = (map: MapView, places: readonly PlaceItem[]): void => {
  drawFlights(map, places);
  map.addSource(placesSource, {
    type: 'geojson',
    data: placeData(places),
    cluster: true,
    clusterRadius: 36,
    clusterMaxZoom: 12,
  });
  const ring = { 'circle-stroke-width': 2, 'circle-stroke-color': color('land') } as const;
  map.addLayer({
    id: groups,
    type: 'circle',
    source: placesSource,
    filter: isGroup,
    paint: { ...ring, 'circle-color': color('accent'), 'circle-radius': 15 },
  });
  map.addLayer({
    id: 'place-counts',
    type: 'symbol',
    source: placesSource,
    filter: isGroup,
    layout: { 'text-field': ['get', 'point_count'], 'text-font': font, 'text-size': 13 },
    paint: { 'text-color': color('land') },
  });
  map.addLayer({
    id: dots,
    type: 'circle',
    source: placesSource,
    filter: ['!', isGroup],
    paint: {
      ...ring,
      'circle-radius': 9,
      'circle-color': [
        'match',
        ['get', 'kind'],
        'work',
        color('work'),
        'company',
        color('company'),
        'travel',
        color('travel'),
        color('table'),
      ],
    },
  });
};

const openGroup = async (map: MapView, group: number, center: LngLat): Promise<void> => {
  const zoom = await map.getSource<GeoJSONSource>(placesSource)?.getClusterExpansionZoom(group);
  map.easeTo({ center, zoom: (zoom ?? map.getZoom()) + 0.5 });
};

export const followClicks = (map: MapView): void => {
  map.on('click', dots, ({ features }) => {
    location.hash = String(features?.[0]?.properties.id);
  });
  map.on('click', groups, ({ features, lngLat }) => {
    void openGroup(map, Number(features?.[0]?.properties.cluster_id), lngLat);
  });
  for (const layer of [dots, groups]) {
    map.on('mouseenter', layer, () => {
      map.getCanvas().style.cursor = 'pointer';
    });
    map.on('mouseleave', layer, () => {
      map.getCanvas().style.cursor = '';
    });
  }
};
