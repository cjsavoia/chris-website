import type { Region } from './place.ts';

export const anchorage: Region = {
  name: 'Anchorage',
  places: [
    {
      name: 'Winner Creek Gorge Trail Head (Lower Winner Creek Trail)',
      kind: 'see',
      at: [60.99543, -149.0926],
      city: 'Anchorage',
      state: 'Alaska',
      country: 'United States',
      address: '601 Crow Creek Rd',
      google: '792080289687883101',
    },
    {
      name: 'White Spot Cafe',
      kind: 'eat',
      at: [61.21868, -149.88381],
      city: 'Anchorage',
      state: 'Alaska',
      country: 'United States',
      address: '109 W 4th Ave',
      cuisine: 'Diner',
      site: 'https://www.whitespotcafe.com',
      google: '7584368616237936317',
      openStreetMap: 'node/5246514228',
    },
  ],
};
