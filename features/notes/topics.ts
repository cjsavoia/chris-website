export const topics = {
  ai: 'AI',
  robotics: 'Robotics',
  electronics: 'Electronics',
  space: 'Space',
  physics: 'Physics',
  writing: 'Writing',
  cars: 'Cars',
  money: 'Money',
  puzzles: 'Puzzles',
  tools: 'Tools',
} as const;

export type Topic = keyof typeof topics;

export const isTopic = (value: string): value is Topic => Object.hasOwn(topics, value);
