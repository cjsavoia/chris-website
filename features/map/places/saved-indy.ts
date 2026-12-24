import type { Region } from './place.ts';

export const indy: Region = {
  name: 'Indy',
  places: [
    {
      name: 'JW Marriott Indianapolis',
      kind: 'stay',
      at: [39.76634, -86.16837],
      city: 'Indianapolis',
      state: 'Indiana',
      country: 'United States',
      address: '10 S West Street',
      site: 'https://www.marriott.com/en-us/hotels/indjw-jw-marriott-indianapolis/overview/',
      google: '15533148858609731690',
      openStreetMap: 'node/5504151848',
    },
    {
      name: 'St. Elmo Steak House',
      kind: 'eat',
      at: [39.76485, -86.1598],
      city: 'Indianapolis',
      state: 'Indiana',
      country: 'United States',
      address: '127 S Illinois St',
      cuisine: 'Steakhouse',
      site: 'https://www.stelmos.com',
      google: '5530210054281842358',
      openStreetMap: 'node/6479327285',
    },
  ],
};
