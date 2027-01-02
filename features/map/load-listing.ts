import { load } from '../../shared/robot/load.ts';
import { type Listing, readListing } from './listing.ts';

export const loadListing = async (list: HTMLElement, address: string): Promise<Listing> => {
  if (location.pathname !== address) {
    const file = await load(address);
    const page =
      file && new DOMParser().parseFromString(new TextDecoder().decode(file), 'text/html');
    const all = page?.querySelector('.areas');
    if (all) {
      list.replaceChildren(...[...all.children].map((item) => document.importNode(item, true)));
    }
  }
  return readListing(list);
};
