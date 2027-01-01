const typesOwnText = 'input, textarea, select, [contenteditable]';

const isPlainLetter = ({ key, ctrlKey, metaKey, altKey, isComposing }: KeyboardEvent): boolean =>
  [...key].length === 1 && key !== ' ' && !(ctrlKey || metaKey || altKey || isComposing);

export const sendTypingTo = (input: HTMLInputElement): void => {
  document.addEventListener('keydown', (event) => {
    const { target, key, defaultPrevented } = event;
    const elsewhere = target instanceof Element && target.closest(typesOwnText);
    if (defaultPrevented || elsewhere || !isPlainLetter(event)) {
      return;
    }
    if (key === '/') {
      event.preventDefault();
    }
    input.focus({ preventScroll: true });
    if (input.selectionStart === input.selectionEnd) {
      input.setSelectionRange(input.value.length, input.value.length);
    }
  });
};
