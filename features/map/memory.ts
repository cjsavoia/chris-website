import type { Stop } from './globe/flight.ts';
import type { Globe } from './globe/globe.ts';

type View = { readonly scroll: number; readonly stop: Stop | undefined };

export const createMemory = (globe: () => Globe | undefined) => {
  const views = new Map<string, View>();
  let beforePlace: View | undefined;

  const look = (): View => beforePlace ?? { scroll: scrollY, stop: globe()?.stop() };
  const show = (view: View | undefined) => {
    scrollTo({ top: view?.scroll ?? 0, behavior: 'instant' });
    if (view?.stop) {
      globe()?.goTo(view.stop);
    }
  };

  return {
    leave: (path: string): void => {
      if (!views.has(path)) {
        views.set(path, look());
      }
    },
    comeBack: (path: string): void => {
      show(views.get(path));
      views.delete(path);
    },
    openPlace: (): void => {
      beforePlace = look();
    },
    closePlace: (): void => {
      show(beforePlace);
      beforePlace = undefined;
    },
  };
};
