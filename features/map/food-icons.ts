import { type Html, html } from '../../shared/html.ts';
import type { Cuisine } from './cuisines.ts';

const shapes = {
  basket: 'M3 10h18l-2 10H5zM7 10l4-7M17 10l-4-7M9.5 13.5v3M14.5 13.5v3',
  beer: 'M5 8h11v12H5zM16 10.5h2.5A1.5 1.5 0 0 1 20 12v4a1.5 1.5 0 0 1-1.5 1.5H16M5 8a2.5 2.5 0 0 1 2-4 3.5 3.5 0 0 1 6.5 0A2.3 2.3 0 0 1 16 8M8.7 11.5v5M12.3 11.5v5',
  bread:
    'M4 11C2 10 2.5 5.5 6.5 5.5h11c4 0 4.5 4.5 2.5 5.5v7a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM9 9l-1 3M13 9l-1 3M17 9l-1 3',
  burger: 'M3.5 10a8.5 6 0 0 1 17 0zM3 13.5h18M3.5 17h17v.5a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3z',
  cocktail: 'M4 4h16l-8 9zM12 13v7.5M8 20.5h8M7 7.5h10',
  coffee:
    'M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10.5h1.5a2.5 2.5 0 0 1 0 5H17M8 6V3M12.5 6V3',
  cone: 'M6.5 11 12 22l5.5-11M5 11h14M6.5 11a5.5 5.5 0 1 1 11 0',
  croissant:
    'M3 16C3 9 7.5 5 12 5s9 4 9 11c0 1.5-2.5 1.5-3.5 0-1-2-2.5-4-5.5-4s-4.5 2-5.5 4c-1 1.5-3.5 1.5-3.5 0zM9.5 5.5l.5 6.7M14.5 5.5l-.5 6.7M5 10l3 3.5M19 10l-3 3.5',
  drumstick:
    'M10.5 14.5C7 12 7 7.5 10 5s8-2 10 1 1 7.5-2 9-5 1.5-7.5-.5zM10.5 14.5l-4 4M6.5 18.5a1.9 1.9 0 1 0-3 .5 1.9 1.9 0 1 0 2.5 2.5 1.9 1.9 0 0 0 .5-3z',
  dumpling:
    'M2.5 17C2.5 10 7 6 12 6s9.5 4 9.5 11c0 1.5-19 1.5-19 0zM12 6v4.5M7.5 7.5 9 11.5M16.5 7.5 15 11.5',
  egg: 'M12 4c5 0 8 2 8.5 6s-1 5-3.5 6-3 4-7 4-7-3-7-7 4-9 9-9zM8.5 11.5a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  fish: 'M2.5 12C5.5 7 12 5.5 17 12c-5 6.5-11.5 5-14.5 0zM17 12l4.5-4v8zM7 11v.5',
  flame:
    'M12 2.5c.5 4 6 6 6 11.5a6 6 0 0 1-12 0c0-2.5 1.5-4 2.5-5.5.5 1.5 1 2 2 2.5 0-3.5 0-6 1.5-8.5z',
  noodles:
    'M3 11h18a9 9 0 0 1-6 8.5V21H9v-1.5A9 9 0 0 1 3 11zM7 11V5M10 11V4M13 8l8-5.5M15 9.5 22 6',
  pasta:
    'M2.5 14h19a9.5 7 0 0 1-19 0zM5 14c0-4 3-6 7-6s7 2 7 6M8.5 14c0-2 1-3 3.5-3s3.5 1 3.5 3M12 8V2M9.5 2v2a2.5 2.5 0 0 0 5 0V2',
  pizza:
    'M3 6.5C8.5 4 15.5 4 21 6.5L12 22zM4.7 9.5c5-2 9.6-2 14.6 0M8.7 12.5a1.3 1.3 0 1 0 2.6 0 1.3 1.3 0 1 0-2.6 0M11.7 16a1.2 1.2 0 1 0 2.4 0 1.2 1.2 0 1 0-2.4 0',
  plate: 'M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-3 2-3.5 6-3.5 10H17',
  pot: 'M4 10h16v7a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3zM2 12.5h2M20 12.5h2M9 7c-1-1.5 1-2.5 0-4M15 7c-1-1.5 1-2.5 0-4',
  sandwich:
    'M2.5 10.5 12 4.5l9.5 6v2h-19zM3.5 15q2.1 2 4.25 0 2.1 2 4.25 0 2.1 2 4.25 0 2.1 2 4.25 0M2.5 18h19v2h-19z',
  skewer:
    'M2.5 21.5 6 18M18 6l3.5-3.5M5.2 16a2.8 2.8 0 1 0 5.6 0 2.8 2.8 0 1 0-5.6 0M9.2 12a2.8 2.8 0 1 0 5.6 0 2.8 2.8 0 1 0-5.6 0M13.2 8a2.8 2.8 0 1 0 5.6 0 2.8 2.8 0 1 0-5.6 0',
  steak:
    'M4 13C3 8 7 4 13 4.5c5 .5 8.5 3.5 8 7.5-.5 3.5-4 3-6 5s-4 3.5-7 2.5-3.5-3.5-4-6.5zM8 11.5a2.2 2.2 0 1 0 4.4 0 2.2 2.2 0 1 0-4.4 0',
  sushi:
    'M3 9a9 4 0 1 0 18 0A9 4 0 1 0 3 9v7c0 2.2 4 4 9 4s9-1.8 9-4V9M8.5 9a3.5 1.5 0 1 0 7 0 3.5 1.5 0 1 0-7 0',
  taco: 'M2.5 18.5a9.5 9.5 0 0 1 19 0zM4.5 12.5C3.5 9.5 6 7.5 8 8.5c.5-3 5-4 6.5-1.5 3-1 5.5 2 4.5 5',
  wine: 'M7 3h10c1 6-1 10-5 10S6 9 7 3zM12 13v7.5M8 20.5h8M6.7 7.5h10.6',
};

const iconOf: Record<Cuisine, keyof typeof shapes> = {
  American: 'burger',
  'Arcade bar': 'beer',
  Argentine: 'steak',
  'Asian fusion': 'noodles',
  Austrian: 'pot',
  Bakery: 'bread',
  Bar: 'cocktail',
  Barbecue: 'flame',
  'Beer garden': 'beer',
  'Beer hall': 'beer',
  Breakfast: 'egg',
  Brewery: 'beer',
  Burgers: 'burger',
  Butcher: 'steak',
  Café: 'coffee',
  'Cajun and Creole': 'pot',
  Canadian: 'pot',
  'Cape Verdean': 'pot',
  Caribbean: 'pot',
  Cheese: 'basket',
  Chinese: 'dumpling',
  Chocolate: 'basket',
  Cidery: 'beer',
  'Cocktail bar': 'cocktail',
  Coffee: 'coffee',
  Crêpes: 'croissant',
  Cuban: 'pot',
  Deli: 'sandwich',
  Diner: 'egg',
  'Dive bar': 'beer',
  Donuts: 'bread',
  Falafel: 'skewer',
  'Farm stand': 'basket',
  'Fast food': 'burger',
  'Fish and chips': 'fish',
  'Food hall': 'plate',
  'Food market': 'basket',
  French: 'croissant',
  German: 'pot',
  Greek: 'skewer',
  Hawaiian: 'fish',
  'Ice cream': 'cone',
  Indian: 'pot',
  International: 'plate',
  Irish: 'pot',
  'Irish pub': 'beer',
  Israeli: 'skewer',
  Italian: 'pasta',
  Japanese: 'sushi',
  Korean: 'noodles',
  Lebanese: 'skewer',
  Mediterranean: 'skewer',
  Mexican: 'taco',
  Nightclub: 'cocktail',
  Peruvian: 'pot',
  Pizza: 'pizza',
  Portuguese: 'fish',
  Pub: 'beer',
  Ramen: 'noodles',
  Sandwiches: 'sandwich',
  Scandinavian: 'fish',
  Seafood: 'fish',
  Southern: 'drumstick',
  Spanish: 'skewer',
  'Sports bar': 'beer',
  Steakhouse: 'steak',
  Sushi: 'sushi',
  'Tea room': 'coffee',
  'Tex-Mex': 'taco',
  Thai: 'noodles',
  'Tiki bar': 'cocktail',
  Vegetarian: 'plate',
  Vietnamese: 'noodles',
  'Wine bar': 'wine',
  Winery: 'wine',
  Wings: 'drumstick',
};

export const foodShapes: Html = html`
        <svg class="foods" aria-hidden="true">${Object.entries(shapes).map(([name, lines]) => html`<symbol id="food-${name}" viewBox="0 0 24 24"><path d="${lines}"/></symbol>`)}</svg>`;

export const foodIcon = (cuisine: Cuisine): Html =>
  html`<svg class="food" data-food="${iconOf[cuisine]}" aria-hidden="true"><use href="#food-${iconOf[cuisine]}"/></svg>`;
