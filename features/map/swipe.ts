import { calm } from '../../shared/media.ts';

const far = 72;
const quick = { speed: 0.5, far: 24 } as const;
const decided = 6;

type Swipe = { readonly x: number; readonly y: number; readonly time: number; isDown?: boolean };

export const enableSwipe = (slot: HTMLElement, dismiss: () => void): void => {
  let swipe: Swipe | undefined;
  let down = 0;

  const follow = (distance: number) => {
    down = Math.max(distance, 0);
    slot.style.translate = down > 0 ? `0 ${down}px` : '';
  };

  slot.addEventListener(
    'touchstart',
    ({ touches, timeStamp }) => {
      const [touch] = touches;
      swipe =
        touch && touches.length === 1
          ? { x: touch.clientX, y: touch.clientY, time: timeStamp }
          : undefined;
    },
    { passive: true },
  );

  slot.addEventListener(
    'touchmove',
    (event) => {
      const [touch] = event.touches;
      if (!(swipe && touch)) {
        return;
      }
      const [across, along] = [touch.clientX - swipe.x, touch.clientY - swipe.y];
      if (swipe.isDown === undefined && along > 0 && along >= Math.abs(across)) {
        event.preventDefault();
      }
      if (swipe.isDown === undefined && Math.hypot(across, along) >= decided) {
        swipe.isDown = along > Math.abs(across);
      }
      if (swipe.isDown) {
        event.preventDefault();
        follow(along);
      }
    },
    { passive: false },
  );

  const springBack = () => {
    const from = slot.style.translate;
    follow(0);
    slot.animate([{ translate: from || '0 0' }, { translate: '0 0' }], {
      duration: calm.matches ? 0 : 220,
      easing: 'ease-out',
    });
  };

  const letGo = (isOver: boolean, time: number) => {
    if (swipe?.isDown) {
      const isQuick = down > quick.far && down / (time - swipe.time) > quick.speed;
      if (isOver && (down > far || isQuick)) {
        follow(0);
        dismiss();
      } else {
        springBack();
      }
    }
    swipe = undefined;
  };
  slot.addEventListener('touchend', ({ timeStamp }) => letGo(true, timeStamp));
  slot.addEventListener('touchcancel', ({ timeStamp }) => letGo(false, timeStamp));
};
