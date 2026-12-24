import type { ExpressionSpecification, GeoJSONSource, LngLat, Map as MapView } from 'maplibre-gl';
import { color, font } from './basemap.ts';
import { shortestFlight } from './flights.ts';
import { cityCenters, type PlaceItem } from './listing.ts';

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

const flightData = (): Features => {
  const home = cityCenters.find((city) => city.home);
  return {
    type: 'FeatureCollection',
    features: cityCenters
      .filter((city) => home && city !== home)
      .map((city) => ({
        type: 'Feature',
        properties: {},
        geometry: {
          type: 'LineString',
          coordinates: shortestFlight(home?.at ?? city.at, city.at),
        },
      })),
  };
};

const drawFlights = (map: MapView): void => {
  map.addSource('flights', { type: 'geojson', data: flightData() });
  const line = { type: 'line', source: 'flights', maxzoom: 9 } as const;
  map.addLayer({
    ...line,
    id: 'flight-glow',
    paint: { 'line-color': color('glow'), 'line-width': 7, 'line-blur': 7, 'line-opacity': 0.6 },
  });
  map.addLayer({
    ...line,
    id: 'flights',
    paint: { 'line-color': color('accent'), 'line-width': 1.5 },
  });
};

export const drawPlaces = (map: MapView, places: readonly PlaceItem[]): void => {
  drawFlights(map);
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
        'eat',
        color('eat'),
        'drink',
        color('drink'),
        'stay',
        color('stay'),
        color('see'),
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
