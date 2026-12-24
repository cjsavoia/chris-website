import {
  type GeoJSONSource,
  LngLatBounds,
  Map as MapView,
  NavigationControl,
  setWorkerUrl,
} from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { basemap } from './basemap.ts';
import { type PlaceItem, placeItems } from './listing.ts';
import { drawPlaces, followClicks, placeData, placesSource } from './markers.ts';

type World = {
  readonly show: (places: readonly PlaceItem[]) => void;
  readonly visit: (place: PlaceItem) => void;
};

const darkMode = matchMedia('(prefers-color-scheme: dark)');

export const drawMap = (container: HTMLElement): World => {
  setWorkerUrl('/scripts/maplibre-gl-worker.mjs');
  let shown: readonly PlaceItem[] = placeItems;
  const map = new MapView({
    container,
    style: basemap(),
    center: [-100, 35],
    zoom: 1.2,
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
    if (!bounds.isEmpty()) {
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
      frame(places);
    },
    visit: ({ at }) => {
      map.flyTo({ center: at, zoom: 16, pitch: 60, bearing: -20, duration: 3500 });
    },
  };
};
