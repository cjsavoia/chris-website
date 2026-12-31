const read = async (address: string): Promise<ArrayBuffer | undefined> => {
  const answer = await fetch(address);
  return answer.ok ? answer.arrayBuffer() : undefined;
};

export const load = (address: string): Promise<ArrayBuffer | undefined> =>
  read(address).catch(() => undefined);
