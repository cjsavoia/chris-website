export const readAddress = (name: string): string | undefined =>
  new URLSearchParams(location.search).get(name)?.toLowerCase();

export const writeAddress = (name: string, value: string | undefined): void => {
  const address = new URL(location.href);
  if (value) {
    address.searchParams.set(name, value.toLowerCase());
  } else {
    address.searchParams.delete(name);
  }
  history.replaceState(history.state, '', address);
};
