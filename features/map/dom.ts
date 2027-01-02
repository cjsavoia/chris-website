export const hide = (item: HTMLElement, isHidden: boolean): void => {
  if (item.hidden !== isHidden) {
    item.hidden = isHidden;
  }
};

export const write = (item: HTMLElement, text: string): void => {
  if (item.textContent !== text) {
    item.textContent = text;
  }
};
