export const showPictures = (): void => {
  for (const frame of document.querySelectorAll<HTMLElement>('.map-picture')) {
    const picture = new Image(640, 360);
    picture.alt = '';
    picture.loading = 'lazy';
    picture.addEventListener('error', () => picture.remove());
    picture.src = frame.dataset.preview ?? '';
    frame.append(picture);
  }
};
