import type { City } from './place.ts';

export const copenhagen: City = {
  name: 'Copenhagen',
  at: [55.6761, 12.5683],
  places: [
    {
      name: 'Restaurant Barr',
      kind: 'eat',
      at: [55.67789, 12.59626],
      site: 'https://restaurantbarr.com',
      book: 'https://www.exploretock.com/restaurant-barr',
      rating: 4,
      note: 'This is a sample note. My own notes and ratings will replace it.',
      sample: true,
    },
    {
      name: 'Designmuseum Danmark',
      kind: 'see',
      at: [55.68638, 12.59335],
      site: 'https://designmuseum.dk/en/',
      sample: true,
    },
  ],
};
