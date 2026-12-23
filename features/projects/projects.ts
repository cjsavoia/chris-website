type Project = {
  readonly name: string;
  readonly about: string;
  readonly link: string;
  readonly image: string;
};

export const projects: readonly Project[] = [
  {
    name: 'NOKA',
    about: 'Homemade energy bites',
    link: 'https://noka-energie.com',
    image: 'noka',
  },
  {
    name: 'JWD',
    about: 'Custom homes on Cape Cod',
    link: 'https://jwdadp.com',
    image: 'jwd',
  },
  {
    name: 'Durrt Rigs',
    about: 'Custom off-road vehicles',
    link: 'https://durrtrigs.com',
    image: 'durrt-rigs',
  },
  {
    name: 'Kat Savoia Sala',
    about: 'Private chef in Paris',
    link: 'https://katsavoia.com',
    image: 'kat-savoia-sala',
  },
  {
    name: 'Lauren Savoia',
    about: 'Art classes, events and original art',
    link: 'https://laurensavoia.com',
    image: 'lauren-savoia',
  },
  {
    name: 'Stephan Savoia',
    about: 'Photojournalist',
    link: 'https://stephansavoia.org',
    image: 'stephan-savoia',
  },
  {
    name: 'f4 & See It Foundation',
    about: 'Photojournalism nonprofit',
    link: 'https://f4andseeit.org',
    image: 'f4-and-see-it',
  },
];
