import { LngLatBounds, Map as MapView, setWorkerUrl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { basemap } from './basemap.ts';
import type { Position } from './globe/sphere.ts';
import { globeLayer } from './globe-layer.ts';
import { type PlaceItem, placeItems } from './listing.ts';
import { drawPlaces, lightUp, placesUnder, showPlaces } from './markers.ts';

type World = {
  readonly show: (places: readonly PlaceItem[], around: readonly PlaceItem[]) => void;
  readonly visit: (place: PlaceItem) => void;
  readonly leave: () => void;
};

const home: Position = [-71.0589, 42.3601];
const overview: Position = [-48, 34];
const farSide: Position = [150, 10];
const turnPerSecond = 0.9;
const widestFrame = 100;
const globeShare = 1.12;
const headerSpace = 124;
const closest = 12;

const zoomToFit = (container: HTMLElement, latitude: number): number => {
  const size = Math.min(container.clientWidth, container.clientHeight - headerSpace) * globeShare;
  return Math.log2((size * Math.PI * Math.cos((latitude * Math.PI) / 180)) / 512);
};

const trips = (places: readonly PlaceItem[]): Position[] =>
  places.filter(({ saved }) => !saved).map(({ at }) => at);

export const drawMap = (container: HTMLElement, open: (place: PlaceItem) => void): World => {
  setWorkerUrl('/scripts/maplibre-gl-worker.mjs');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let shown: readonly PlaceItem[] = placeItems;
  let atRest = false;
  const map = new MapView({
    container,
    style: basemap(),
    center: farSide,
    zoom: zoomToFit(container, farSide[1]),
    pixelRatio: Math.min(devicePixelRatio, 2),
    attributionControl: { compact: false },
  });
  map.setPadding({ top: headerSpace });
  const globe = globeLayer(map, home, still, trips(shown));
  map.on('style.load', () => {
    map.addLayer(globe.layer);
    drawPlaces(map, shown);
  });

  const move = { pitch: 0, bearing: 0, duration: 2600 };
  const showWorld = () => {
    atRest = true;
    map.flyTo({ ...move, center: overview, zoom: zoomToFit(container, overview[1]) });
  };
  const frame = (places: readonly PlaceItem[]) => {
    atRest = false;
    const bounds = new LngLatBounds();
    for (const { at } of places) {
      bounds.extend(at);
    }
    if (bounds.isEmpty() || bounds.getEast() - bounds.getWest() > widestFrame) {
      showWorld();
    } else {
      map.fitBounds(bounds, { ...move, padding: 72, maxZoom: closest });
    }
  };

  map.on('click', ({ point }) => {
    const [first, ...others] = placesUnder(map, point);
    if (first && (others.length === 0 || map.getZoom() >= closest)) {
      open(first);
    } else if (first) {
      frame([first, ...others]);
    }
  });
  for (const touch of ['mousedown', 'touchstart', 'wheel'] as const) {
    map.on(touch, () => {
      atRest = false;
    });
  }

  let last = performance.now();
  const animate = (now: number) => {
    const seconds = Math.min((now - last) / 1000, 0.1);
    last = now;
    if (!still.matches && map.getZoom() < 6.5) {
      if (atRest && !map.isMoving()) {
        const { lng, lat } = map.getCenter();
        map.jumpTo({ center: [lng + seconds * turnPerSecond, lat] });
      }
      map.triggerRepaint();
    }
    requestAnimationFrame(animate);
  };
  requestAnimationFrame(animate);

  return {
    show: (places, around) => {
      shown = places;
      showPlaces(map, places);
      globe.show(trips(places));
      frame(around);
    },
    visit: ({ id, at }) => {
      atRest = false;
      lightUp(map, id);
      map.flyTo({ center: at, zoom: 14, pitch: 58, bearing: -20, duration: 4200, curve: 1.5 });
    },
    leave: () => {
      lightUp(map, '');
      frame(shown);
    },
  };
};
