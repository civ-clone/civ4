// Made by tools/make-tables.py from Beyond the Sword 3.19: change that, not this.

export interface ProcessEntry {
  key: string;
  name: string;
  techPrereq: string;
  productionToCommerceModifiers: {
    gold?: number;
    research?: number;
    culture?: number;
  };
}

export const processes: ProcessEntry[] = [
  {
    key: 'Wealth',
    name: 'Wealth',
    techPrereq: 'Currency',
    productionToCommerceModifiers: {
      gold: 100,
    },
  },
  {
    key: 'Research',
    name: 'Research',
    techPrereq: 'Alphabet',
    productionToCommerceModifiers: {
      research: 100,
    },
  },
  {
    key: 'Culture',
    name: 'Culture',
    techPrereq: 'Music',
    productionToCommerceModifiers: {
      culture: 100,
    },
  },
];

export default processes;
