// Made by tools/make-tables.py from Beyond the Sword 3.19: change that, not this.

export interface HurryEntry {
  key: string;
  name: string;
  productionPerPopulation?: number;
  anger?: boolean;
  goldPerProduction?: number;
}

export const hurries: HurryEntry[] = [
  {
    key: 'Population',
    name: 'Population',
    productionPerPopulation: 30,
    anger: true,
  },
  {
    key: 'Gold',
    name: 'Gold',
    goldPerProduction: 3,
  },
];

export default hurries;
