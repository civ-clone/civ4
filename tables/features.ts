// Made by tools/make-tables.py from Beyond the Sword 3.19: change that, not this.

export interface FeatureEntry {
  key: string;
  name: string;
  movement: number;
  impassable?: boolean;
  terrainBooleans?: { [name: string]: number };
  yieldChanges?: { food?: number; commerce?: number; production?: number };
  seeThrough?: number;
  healthPercent?: number;
  defense?: number;
  growth?: number;
  appearance?: number;
  noCoast?: boolean;
  noRiver?: boolean;
  noAdjacent?: boolean;
  requiresFlatlands?: boolean;
  addsFreshWater?: boolean;
  noCity?: boolean;
  noImprovement?: boolean;
  riverYieldChange?: { commerce: number };
  requiresRiver?: boolean;
  disappearance?: number;
}

export const features: FeatureEntry[] = [
  {
    key: 'Ice',
    name: 'Ice',
    movement: 1,
    impassable: true,
    terrainBooleans: {
      Coast: 1,
      Ocean: 1,
    },
  },
  {
    key: 'Jungle',
    name: 'Jungle',
    yieldChanges: {
      food: -1,
    },
    movement: 2,
    seeThrough: 1,
    healthPercent: -25,
    defense: 50,
    growth: 16,
    terrainBooleans: {
      Grassland: 1,
    },
  },
  {
    key: 'Oasis',
    name: 'Oasis',
    yieldChanges: {
      food: 3,
      commerce: 2,
    },
    movement: 2,
    seeThrough: 1,
    appearance: 500,
    noCoast: true,
    noRiver: true,
    noAdjacent: true,
    requiresFlatlands: true,
    addsFreshWater: true,
    noCity: true,
    noImprovement: true,
    terrainBooleans: {
      Desert: 1,
    },
  },
  {
    key: 'FloodPlains',
    name: 'Flood Plains',
    yieldChanges: {
      food: 3,
    },
    riverYieldChange: {
      commerce: 1,
    },
    movement: 1,
    healthPercent: -40,
    appearance: 10000,
    requiresFlatlands: true,
    requiresRiver: true,
    terrainBooleans: {
      Desert: 1,
    },
  },
  {
    key: 'Forest',
    name: 'Forest',
    yieldChanges: {
      production: 1,
    },
    movement: 2,
    seeThrough: 1,
    healthPercent: 50,
    defense: 50,
    growth: 8,
    terrainBooleans: {
      Grassland: 1,
      Plains: 1,
      Tundra: 1,
    },
  },
  {
    key: 'Fallout',
    name: 'Fallout',
    yieldChanges: {
      food: -3,
      production: -3,
      commerce: -3,
    },
    movement: 2,
    healthPercent: -50,
    disappearance: 500,
    noImprovement: true,
  },
];

export default features;
