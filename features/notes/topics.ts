export const topics = {
  ai: { name: 'AI', theme: 'ai' },
  robotics: { name: 'Robotics', theme: 'robots' },
  electronics: { name: 'Electronics', theme: 'robots' },
  space: { name: 'Space', theme: 'space' },
  physics: { name: 'Physics', theme: 'space' },
  writing: { name: 'Writing', theme: 'space' },
  cars: { name: 'Cars', theme: 'space' },
  money: { name: 'Money', theme: 'space' },
  puzzles: { name: 'Puzzles', theme: 'space' },
  tools: { name: 'Tools', theme: 'space' },
} as const;

export type Topic = keyof typeof topics;

export const isTopic = (value: string): value is Topic => Object.hasOwn(topics, value);
