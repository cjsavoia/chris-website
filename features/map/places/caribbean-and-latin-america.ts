import type { Region } from './place.ts';

export const caribbeanAndLatinAmerica: Region = {
  name: 'Caribbean and Latin America',
  places: [
    { name: 'Cancún', kind: 'travel', at: [21.16191, -86.85153] },
    { name: 'Punta Cana', kind: 'travel', at: [18.55497, -68.37207] },
    { name: 'San José', kind: 'work', at: [9.92807, -84.09072] },
    { name: 'Santo Domingo Province', kind: 'work', at: [18.51043, -69.84041] },
    { name: 'Aguadilla', kind: 'work', at: [18.4637, -67.12566] },
    {
      name: 'Lufthansa Technik Puerto Rico',
      kind: 'company',
      at: [18.50016, -67.12699],
      site: 'https://www.lufthansa-technik.com/en/puerto-rico',
    },
    { name: 'Phillips', kind: 'company', at: [9.98703, -84.27919] },
  ],
};
