import {
  type CenterZoomBearing,
  type GeoJSONSource,
  LngLatBounds,
  Map as MapView,
  NavigationControl,
  setWorkerUrl,
} from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { basemap } from './basemap.ts';
import { type PlaceItem, placeItems } from './listing.ts';
import {
  drawPlaces,
  flightData,
  flightsSource,
  followClicks,
  placeData,
  placesSource,
} from './markers.ts';

type World = {
  readonly show: (places: readonly PlaceItem[]) => void;
  readonly visit: (place: PlaceItem) => void;
};

const wholeWorld = { center: [-55, 42], zoom: 1.9 } satisfies CenterZoomBearing;
const widestFrame = 120;
const darkMode = matchMedia('(prefers-color-scheme: dark)');

export const drawMap = (container: HTMLElement): World => {
  setWorkerUrl('/scripts/maplibre-gl-worker.mjs');
  let shown: readonly PlaceItem[] = placeItems;
  const map = new MapView({
    container,
    style: basemap(),
    center: [-150, 30],
    zoom: 0.8,
    attributionControl: { compact: true },
  });
  map.addControl(new NavigationControl({ visualizePitch: true }), 'top-right');
  map.on('style.load', () => drawPlaces(map, shown));
  followClicks(map);
  darkMode.addEventListener('change', () => map.setStyle(basemap(), { diff: false }));

  const frame = (places: readonly PlaceItem[]) => {
    const bounds = new LngLatBounds();
    for (const { at } of places) {
      bounds.extend(at);
    }
    if (bounds.getEast() - bounds.getWest() > widestFrame) {
      map.flyTo({ ...wholeWorld, pitch: 0, bearing: 0, duration: 2500 });
    } else if (!bounds.isEmpty()) {
      map.fitBounds(bounds, { padding: 64, maxZoom: 14, pitch: 0, bearing: 0, duration: 2500 });
    }
  };

  map.once('load', () => {
    if (!location.hash) {
      frame(shown);
    }
  });

  return {
    show: (places) => {
      shown = places;
      void map.getSource<GeoJSONSource>(placesSource)?.setData(placeData(places));
      void map.getSource<GeoJSONSource>(flightsSource)?.setData(flightData(places));
      frame(places);
    },
    visit: ({ at }) => {
      map.flyTo({ center: at, zoom: 14.5, pitch: 60, bearing: -20, duration: 3500 });
    },
  };
};
