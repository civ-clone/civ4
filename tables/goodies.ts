// Made by tools/make-tables.py from Beyond the Sword 3.19: change that, not this.

export interface GoodyEntry {
  key: string;
  name: string;
  gold?: number;
  goldRand1?: number;
  goldRand2?: number;
  mapOffset?: number;
  mapRange?: number;
  mapProb?: number;
  unitClass?: string;
  experience?: number;
  healing?: number;
  damagePrereq?: number;
  tech?: boolean;
  bad?: boolean;
  barbarianClass?: string;
  barbarianUnitProb?: number;
  minBarbarians?: number;
}

export const goodies: GoodyEntry[] = [
  {
    key: 'LowGold',
    name: 'Low Gold',
    gold: 20,
    goldRand1: 21,
    goldRand2: 21,
  },
  {
    key: 'HighGold',
    name: 'High Gold',
    gold: 20,
    goldRand1: 51,
    goldRand2: 51,
  },
  {
    key: 'Map',
    name: 'Map',
    mapOffset: 4,
    mapRange: 4,
    mapProb: 80,
  },
  {
    key: 'Settler',
    name: 'Settler',
    unitClass: 'Settler',
  },
  {
    key: 'Warrior',
    name: 'Warrior',
    unitClass: 'Warrior',
  },
  {
    key: 'Scout',
    name: 'Scout',
    unitClass: 'Scout',
  },
  {
    key: 'Worker',
    name: 'Worker',
    unitClass: 'Worker',
  },
  {
    key: 'Experience',
    name: 'Experience',
    experience: 5,
  },
  {
    key: 'Healing',
    name: 'Healing',
    healing: 100,
    damagePrereq: 60,
  },
  {
    key: 'Tech',
    name: 'Tech',
    tech: true,
  },
  {
    key: 'BarbariansWeak',
    name: 'Barbarians Weak',
    bad: true,
    barbarianClass: 'Warrior',
    barbarianUnitProb: 20,
    minBarbarians: 1,
  },
  {
    key: 'BarbariansStrong',
    name: 'Barbarians Strong',
    bad: true,
    barbarianClass: 'Warrior',
    barbarianUnitProb: 40,
    minBarbarians: 2,
  },
];

export default goodies;
