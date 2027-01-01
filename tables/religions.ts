// Made by tools/make-tables.py from Beyond the Sword 3.19: change that, not this.

export interface ReligionEntry {
  key: string;
  name: string;
  techPrereq: string;
  freeUnitClass: string;
  spreadFactor: number;
  globalReligionCommerces: { gold: number };
  holyCityCommerces: { culture: number };
  stateReligionCommerces: { culture: number };
  freeUnits?: number;
}

export const religions: ReligionEntry[] = [
  {
    key: 'Judaism',
    name: 'Judaism',
    techPrereq: 'Monotheism',
    freeUnitClass: 'JewishMissionary',
    spreadFactor: 100,
    globalReligionCommerces: {
      gold: 1,
    },
    holyCityCommerces: {
      culture: 4,
    },
    stateReligionCommerces: {
      culture: 1,
    },
  },
  {
    key: 'Christianity',
    name: 'Christianity',
    techPrereq: 'Theology',
    freeUnitClass: 'ChristianMissionary',
    freeUnits: 1,
    spreadFactor: 100,
    globalReligionCommerces: {
      gold: 1,
    },
    holyCityCommerces: {
      culture: 4,
    },
    stateReligionCommerces: {
      culture: 1,
    },
  },
  {
    key: 'Islam',
    name: 'Islam',
    techPrereq: 'DivineRight',
    freeUnitClass: 'IslamicMissionary',
    freeUnits: 1,
    spreadFactor: 100,
    globalReligionCommerces: {
      gold: 1,
    },
    holyCityCommerces: {
      culture: 4,
    },
    stateReligionCommerces: {
      culture: 1,
    },
  },
  {
    key: 'Hinduism',
    name: 'Hinduism',
    techPrereq: 'Polytheism',
    freeUnitClass: 'HinduMissionary',
    spreadFactor: 100,
    globalReligionCommerces: {
      gold: 1,
    },
    holyCityCommerces: {
      culture: 4,
    },
    stateReligionCommerces: {
      culture: 1,
    },
  },
  {
    key: 'Buddhism',
    name: 'Buddhism',
    techPrereq: 'Meditation',
    freeUnitClass: 'BuddhistMissionary',
    spreadFactor: 100,
    globalReligionCommerces: {
      gold: 1,
    },
    holyCityCommerces: {
      culture: 4,
    },
    stateReligionCommerces: {
      culture: 1,
    },
  },
  {
    key: 'Confucianism',
    name: 'Confucianism',
    techPrereq: 'CodeOfLaws',
    freeUnitClass: 'ConfucianMissionary',
    freeUnits: 1,
    spreadFactor: 100,
    globalReligionCommerces: {
      gold: 1,
    },
    holyCityCommerces: {
      culture: 4,
    },
    stateReligionCommerces: {
      culture: 1,
    },
  },
  {
    key: 'Taoism',
    name: 'Taoism',
    techPrereq: 'Philosophy',
    freeUnitClass: 'TaoistMissionary',
    freeUnits: 1,
    spreadFactor: 100,
    globalReligionCommerces: {
      gold: 1,
    },
    holyCityCommerces: {
      culture: 4,
    },
    stateReligionCommerces: {
      culture: 1,
    },
  },
];

export default religions;
