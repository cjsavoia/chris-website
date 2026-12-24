import type { Region } from './place.ts';

export const alaskaAndCanada: Region = {
  name: 'Alaska and Canada',
  places: [
    { name: 'Ottawa', kind: 'travel', at: [45.42153, -75.69719] },
    { name: 'Montreal', kind: 'travel', at: [45.50169, -73.56726] },
    { name: 'Flattop Mountain', kind: 'travel', at: [61.09056, -149.66528] },
    { name: 'Winner Creek Trail', kind: 'travel', at: [60.96287, -149.10603] },
    {
      name: 'Alaska Wildlife Conservation Center',
      kind: 'travel',
      at: [60.8248, -148.98308],
      site: 'https://alaskawildlife.org',
    },
    { name: 'Anchorage', kind: 'work', at: [61.21806, -149.90028] },
    { name: 'Elmendorf Air Force Base', kind: 'company', at: [61.25364, -149.81125] },
  ],
};
