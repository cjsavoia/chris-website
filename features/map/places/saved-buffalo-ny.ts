import type { Region } from './place.ts';

export const buffaloNy: Region = {
  name: 'Buffalo, NY',
  places: [
    {
      name: "Duff's Famous Wings",
      kind: 'eat',
      at: [42.97053, -78.69433],
      city: 'Buffalo',
      state: 'New York',
      country: 'United States',
      address: '4545 Transit Rd',
      cuisine: 'Chicken',
      site: 'https://www.duffswings.com',
      google: '15352064847168654441',
    },
    {
      name: 'Anchor Bar',
      kind: 'eat',
      at: [42.90234, -78.8685],
      city: 'Buffalo',
      state: 'New York',
      country: 'United States',
      address: '1047 Main St',
      cuisine: 'Bar and grill',
      site: 'https://www.anchorbar.com/buffalo',
      google: '4827576641347365004',
    },
    {
      name: 'Bocce Club Pizza',
      kind: 'eat',
      at: [42.96893, -78.81427],
      city: 'Amherst',
      state: 'New York',
      country: 'United States',
      address: '4174 Bailey Ave',
      cuisine: 'Pizza',
      site: 'https://bocceclubpizza.com/',
      google: '15760688455836074480',
    },
  ],
};
