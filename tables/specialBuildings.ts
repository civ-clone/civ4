// Made by tools/make-tables.py from Beyond the Sword 3.19: change that, not this.

export interface SpecialBuildingEntry {
  key: string;
  name: string;
  techPrereq?: string;
  valid?: boolean;
  productionTraits?: { [name: string]: number };
  obsoleteTech?: string;
}

export const specialBuildings: SpecialBuildingEntry[] = [
  {
    key: 'BombShelter',
    name: 'Bomb Shelter',
  },
  {
    key: 'Temple',
    name: 'Temple',
    techPrereq: 'Priesthood',
    valid: true,
    productionTraits: {
      Spiritual: 100,
    },
  },
  {
    key: 'Cathedral',
    name: 'Cathedral',
    techPrereq: 'Music',
    valid: true,
  },
  {
    key: 'Monastery',
    name: 'Monastery',
    obsoleteTech: 'ScientificMethod',
    techPrereq: 'Meditation',
    valid: true,
  },
];

export default specialBuildings;
