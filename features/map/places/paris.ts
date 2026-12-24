import type { City } from './place.ts';

export const paris: City = {
  name: 'Paris',
  at: [48.8566, 2.3522],
  places: [
    {
      name: 'Septime',
      kind: 'eat',
      at: [48.85363, 2.38092],
      site: 'https://www.septime-charonne.fr',
      book: 'https://bookings.zenchef.com/results?rid=356354&pid=1001&lang=fr',
      sample: true,
    },
    {
      name: 'Musée Rodin',
      kind: 'see',
      at: [48.85528, 2.31583],
      site: 'https://www.musee-rodin.fr/en',
      book: 'https://musee-rodin.tickeasy.com/en-GB/home',
      rating: 4,
      note: 'This is a sample note. My own notes and ratings will replace it.',
      sample: true,
    },
    {
      name: 'Sainte-Chapelle',
      kind: 'see',
      at: [48.85528, 2.345],
      site: 'https://www.sainte-chapelle.fr/en',
      sample: true,
    },
  ],
};
