// Made by tools/make-tables.py from Beyond the Sword 3.19: change that, not this.

export interface BonusClassEntry {
  key: string;
  name: string;
  unique?: number;
}

export const bonusClasses: BonusClassEntry[] = [
  {
    key: 'General',
    name: 'General',
  },
  {
    key: 'Grain',
    name: 'Grain',
    unique: 5,
  },
  {
    key: 'Livestock',
    name: 'Livestock',
    unique: 5,
  },
  {
    key: 'Rush',
    name: 'Rush',
    unique: 4,
  },
  {
    key: 'Modern',
    name: 'Modern',
    unique: 4,
  },
  {
    key: 'Wonder',
    name: 'Wonder',
    unique: 8,
  },
];

export default bonusClasses;
