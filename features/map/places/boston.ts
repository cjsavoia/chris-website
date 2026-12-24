import type { City } from './place.ts';

export const boston: City = {
  name: 'Boston',
  at: [42.3601, -71.0589],
  home: true,
  places: [
    {
      name: 'Neptune Oyster',
      kind: 'eat',
      at: [42.3633, -71.056],
      site: 'https://www.neptuneoyster.com',
      sample: true,
    },
    {
      name: 'Sarma',
      kind: 'eat',
      at: [42.38826, -71.09546],
      site: 'https://www.sarmarestaurant.com',
      book: 'https://resy.com/cities/bos/sarma',
      sample: true,
    },
    {
      name: 'Row 34',
      kind: 'eat',
      at: [42.34958, -71.04755],
      site: 'https://www.row34.com',
      book: 'https://www.opentable.com/r/row-34-boston',
      sample: true,
    },
    {
      name: 'Isabella Stewart Gardner Museum',
      kind: 'see',
      at: [42.33861, -71.09889],
      site: 'https://www.gardnermuseum.org',
      rating: 4,
      note: 'This is a sample note. My own notes and ratings will replace it.',
      sample: true,
    },
  ],
};
