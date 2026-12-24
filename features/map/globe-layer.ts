import type { CustomLayerInterface, Map as MapView } from 'maplibre-gl';
import { color } from './basemap.ts';
import { createEarth } from './globe/earth.ts';
import { createFlights } from './globe/flights.ts';
import { toRgb } from './globe/program.ts';
import { type Position, toVector } from './globe/sphere.ts';
import { sunOverhead } from './globe/sun.ts';

type GlobeLayer = {
  readonly layer: CustomLayerInterface;
  readonly show: (places: readonly Position[]) => void;
};

const landing = { from: 4.4, to: 6.2 };
const launchSpeed = 0.55;
const finished = 10;
const flightWidth = 7;

const fade = (zoom: number): number =>
  1 - Math.min(1, Math.max(0, (zoom - landing.from) / (landing.to - landing.from)));

export const globeLayer = (
  map: MapView,
  home: Position,
  still: MediaQueryList,
  first: readonly Position[],
): GlobeLayer => {
  let places = first;
  let launched = 0;
  let drawing:
    | { earth: ReturnType<typeof createEarth>; flights: ReturnType<typeof createFlights> }
    | undefined;
  return {
    show: (shown) => {
      places = shown;
      launched = performance.now();
      drawing?.flights.show(places);
    },
    layer: {
      id: 'globe',
      type: 'custom',
      onAdd: (_, gl) => {
        const beam = toRgb(color('color-beam'));
        const palette = {
          beam,
          night: toRgb(color('color-night')),
          steel: toRgb(color('color-steel')),
          lamp: toRgb(color('map-lamp')),
        };
        const earth = createEarth(gl, palette, () => {
          launched = performance.now();
          map.triggerRepaint();
        });
        drawing = { earth, flights: createFlights(gl, beam, home) };
        drawing.flights.show(places);
      },
      render: (gl, { defaultProjectionData: { mainMatrix: projection } }) => {
        const opacity = fade(map.getZoom());
        const seconds = launched ? (performance.now() - launched) / 1000 : 0;
        drawing?.earth({ projection, sun: toVector(sunOverhead(Date.now())), opacity });
        drawing?.flights.draw({
          projection,
          opacity,
          seconds: still.matches ? finished : seconds,
          reach: still.matches ? finished : seconds * launchSpeed,
          width: (flightWidth * gl.drawingBufferWidth) / map.getContainer().clientWidth,
        });
      },
    },
  };
};
