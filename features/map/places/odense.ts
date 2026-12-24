import type { City } from './place.ts';

export const odense: City = {
  name: 'Odense',
  at: [55.4038, 10.4024],
  places: [
    {
      name: 'Restaurant ARO',
      kind: 'eat',
      at: [55.4022, 10.40814],
      site: 'https://www.restaurant-aro.dk',
      sample: true,
    },
    {
      name: 'H.C. Andersens Hus',
      kind: 'see',
      at: [55.3985, 10.3907],
      site: 'https://hcandersenshus.dk/en/',
      book: 'https://hcandersenshus.dk/en/ticket/',
      rating: 4,
      note: 'This is a sample note. My own notes and ratings will replace it.',
      sample: true,
    },
    {
      name: 'Egeskov Castle',
      kind: 'see',
      at: [55.1762, 10.49021],
      site: 'https://egeskov.dk/en',
      sample: true,
    },
  ],
};
