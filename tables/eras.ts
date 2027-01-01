// Made by tools/make-tables.py from Beyond the Sword 3.19: change that, not this.

export interface EraEntry {
  key: string;
  name: string;
  startingUnitMultiplier: number;
  startingExploreUnits: number;
  growthPercent: number;
  trainPercent: number;
  constructPercent: number;
  createPercent: number;
  researchPercent: number;
  buildPercent: number;
  improvementPercent: number;
  greatPeoplePercent: number;
  culturePercent: number;
  anarchyPercent: number;
  eventChancePerTurn: number;
  noAnimals?: boolean;
  startingDefenseUnits?: number;
  startingWorkerUnits?: number;
  startingGold?: number;
  startPercent?: number;
  noGoodies?: boolean;
  noBarbUnits?: boolean;
  freePopulation?: number;
  noBarbCities?: boolean;
}

export const eras: EraEntry[] = [
  {
    key: 'Ancient',
    name: 'Ancient',
    startingUnitMultiplier: 1,
    startingExploreUnits: 1,
    growthPercent: 100,
    trainPercent: 100,
    constructPercent: 100,
    createPercent: 100,
    researchPercent: 100,
    buildPercent: 100,
    improvementPercent: 100,
    greatPeoplePercent: 100,
    culturePercent: 100,
    anarchyPercent: 50,
    eventChancePerTurn: 1,
  },
  {
    key: 'Classical',
    name: 'Classical',
    noAnimals: true,
    startingUnitMultiplier: 1,
    startingDefenseUnits: 1,
    startingWorkerUnits: 1,
    startingExploreUnits: 1,
    startingGold: 10,
    startPercent: 10,
    growthPercent: 100,
    trainPercent: 100,
    constructPercent: 100,
    createPercent: 100,
    researchPercent: 90,
    buildPercent: 100,
    improvementPercent: 100,
    greatPeoplePercent: 100,
    culturePercent: 100,
    anarchyPercent: 50,
    eventChancePerTurn: 2,
  },
  {
    key: 'Medieval',
    name: 'Medieval',
    noGoodies: true,
    noAnimals: true,
    startingUnitMultiplier: 2,
    startingDefenseUnits: 2,
    startingWorkerUnits: 1,
    startingExploreUnits: 1,
    startingGold: 25,
    startPercent: 25,
    growthPercent: 100,
    trainPercent: 100,
    constructPercent: 100,
    createPercent: 100,
    researchPercent: 80,
    buildPercent: 100,
    improvementPercent: 100,
    greatPeoplePercent: 100,
    culturePercent: 100,
    anarchyPercent: 40,
    eventChancePerTurn: 4,
  },
  {
    key: 'Renaissance',
    name: 'Renaissance',
    noGoodies: true,
    noAnimals: true,
    noBarbUnits: true,
    startingUnitMultiplier: 2,
    startingDefenseUnits: 2,
    startingWorkerUnits: 1,
    startingExploreUnits: 1,
    startingGold: 50,
    freePopulation: 1,
    startPercent: 37,
    growthPercent: 90,
    trainPercent: 90,
    constructPercent: 90,
    createPercent: 90,
    researchPercent: 70,
    buildPercent: 90,
    improvementPercent: 90,
    greatPeoplePercent: 90,
    culturePercent: 90,
    anarchyPercent: 40,
    eventChancePerTurn: 4,
  },
  {
    key: 'Industrial',
    name: 'Industrial',
    noGoodies: true,
    noAnimals: true,
    noBarbUnits: true,
    startingUnitMultiplier: 3,
    startingDefenseUnits: 3,
    startingWorkerUnits: 2,
    startingExploreUnits: 2,
    startingGold: 100,
    freePopulation: 2,
    startPercent: 50,
    growthPercent: 80,
    trainPercent: 80,
    constructPercent: 80,
    createPercent: 80,
    researchPercent: 60,
    buildPercent: 80,
    improvementPercent: 80,
    greatPeoplePercent: 80,
    culturePercent: 80,
    anarchyPercent: 34,
    eventChancePerTurn: 6,
  },
  {
    key: 'Modern',
    name: 'Modern',
    noGoodies: true,
    noAnimals: true,
    noBarbUnits: true,
    noBarbCities: true,
    startingUnitMultiplier: 3,
    startingDefenseUnits: 3,
    startingWorkerUnits: 2,
    startingExploreUnits: 2,
    startingGold: 200,
    freePopulation: 3,
    startPercent: 65,
    growthPercent: 70,
    trainPercent: 70,
    constructPercent: 70,
    createPercent: 70,
    researchPercent: 50,
    buildPercent: 70,
    improvementPercent: 70,
    greatPeoplePercent: 70,
    culturePercent: 70,
    anarchyPercent: 34,
    eventChancePerTurn: 8,
  },
  {
    key: 'Future',
    name: 'Future',
    noGoodies: true,
    noAnimals: true,
    noBarbUnits: true,
    noBarbCities: true,
    startingUnitMultiplier: 3,
    startingDefenseUnits: 3,
    startingWorkerUnits: 3,
    startingExploreUnits: 2,
    startingGold: 400,
    freePopulation: 4,
    startPercent: 80,
    growthPercent: 60,
    trainPercent: 60,
    constructPercent: 60,
    createPercent: 60,
    researchPercent: 40,
    buildPercent: 60,
    improvementPercent: 60,
    greatPeoplePercent: 60,
    culturePercent: 60,
    anarchyPercent: 34,
    eventChancePerTurn: 10,
  },
];

export default eras;
