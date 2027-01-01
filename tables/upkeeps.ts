// Made by tools/make-tables.py from Beyond the Sword 3.19: change that, not this.

export interface UpkeepEntry {
  key: string;
  name: string;
  populationPercent: number;
  cityPercent: number;
}

export const upkeeps: UpkeepEntry[] = [
  {
    key: 'Low',
    name: 'Low',
    populationPercent: 8,
    cityPercent: 40,
  },
  {
    key: 'Medium',
    name: 'Medium',
    populationPercent: 12,
    cityPercent: 50,
  },
  {
    key: 'High',
    name: 'High',
    populationPercent: 16,
    cityPercent: 60,
  },
];

export default upkeeps;
