// Made by tools/make-tables.py from Beyond the Sword 3.19: change that, not this.

export interface WorldEntry {
  key: string;
  name: string;
  defaultPlayers: number;
  unitNameModifier?: number;
  targetNumCities: number;
  numFreeBuildingBonuses: number;
  maxConscriptModifier?: number;
  warWearinessModifier: number;
  gridWidth: number;
  gridHeight: number;
  terrainGrainChange?: number;
  featureGrainChange?: number;
  researchPercent: number;
  tradeProfitPercent: number;
  distanceMaintenancePercent: number;
  numCitiesMaintenancePercent: number;
  colonyMaintenancePercent: number;
  corporationMaintenancePercent: number;
  numCitiesAnarchyPercent: number;
  buildingClassPrereqModifier?: number;
}

export const worlds: WorldEntry[] = [
  {
    key: 'Duel',
    name: 'Duel',
    defaultPlayers: 2,
    unitNameModifier: 50,
    targetNumCities: 4,
    numFreeBuildingBonuses: 1,
    maxConscriptModifier: -50,
    warWearinessModifier: 50,
    gridWidth: 10,
    gridHeight: 6,
    terrainGrainChange: -1,
    featureGrainChange: -1,
    researchPercent: 100,
    tradeProfitPercent: 80,
    distanceMaintenancePercent: 50,
    numCitiesMaintenancePercent: 45,
    colonyMaintenancePercent: 67,
    corporationMaintenancePercent: 400,
    numCitiesAnarchyPercent: 11,
  },
  {
    key: 'Tiny',
    name: 'Tiny',
    defaultPlayers: 3,
    unitNameModifier: 40,
    targetNumCities: 4,
    numFreeBuildingBonuses: 1,
    maxConscriptModifier: -25,
    warWearinessModifier: 30,
    gridWidth: 13,
    gridHeight: 8,
    terrainGrainChange: -1,
    featureGrainChange: -1,
    researchPercent: 110,
    tradeProfitPercent: 70,
    distanceMaintenancePercent: 60,
    numCitiesMaintenancePercent: 40,
    colonyMaintenancePercent: 60,
    corporationMaintenancePercent: 200,
    numCitiesAnarchyPercent: 10,
  },
  {
    key: 'Small',
    name: 'Small',
    defaultPlayers: 5,
    unitNameModifier: 30,
    targetNumCities: 5,
    numFreeBuildingBonuses: 3,
    buildingClassPrereqModifier: 25,
    warWearinessModifier: 10,
    gridWidth: 16,
    gridHeight: 10,
    researchPercent: 120,
    tradeProfitPercent: 60,
    distanceMaintenancePercent: 70,
    numCitiesMaintenancePercent: 35,
    colonyMaintenancePercent: 52,
    corporationMaintenancePercent: 150,
    numCitiesAnarchyPercent: 9,
  },
  {
    key: 'Standard',
    name: 'Standard',
    defaultPlayers: 7,
    unitNameModifier: 20,
    targetNumCities: 5,
    numFreeBuildingBonuses: 5,
    buildingClassPrereqModifier: 50,
    maxConscriptModifier: 25,
    warWearinessModifier: -10,
    gridWidth: 21,
    gridHeight: 13,
    researchPercent: 130,
    tradeProfitPercent: 50,
    distanceMaintenancePercent: 80,
    numCitiesMaintenancePercent: 30,
    colonyMaintenancePercent: 45,
    corporationMaintenancePercent: 100,
    numCitiesAnarchyPercent: 8,
  },
  {
    key: 'Large',
    name: 'Large',
    defaultPlayers: 9,
    unitNameModifier: 10,
    targetNumCities: 6,
    numFreeBuildingBonuses: 6,
    buildingClassPrereqModifier: 75,
    maxConscriptModifier: 50,
    warWearinessModifier: -30,
    gridWidth: 26,
    gridHeight: 16,
    terrainGrainChange: 1,
    featureGrainChange: 1,
    researchPercent: 140,
    tradeProfitPercent: 40,
    distanceMaintenancePercent: 90,
    numCitiesMaintenancePercent: 25,
    colonyMaintenancePercent: 37,
    corporationMaintenancePercent: 75,
    numCitiesAnarchyPercent: 7,
  },
  {
    key: 'Huge',
    name: 'Huge',
    defaultPlayers: 11,
    targetNumCities: 6,
    numFreeBuildingBonuses: 7,
    buildingClassPrereqModifier: 100,
    maxConscriptModifier: 75,
    warWearinessModifier: -50,
    gridWidth: 32,
    gridHeight: 20,
    terrainGrainChange: 1,
    featureGrainChange: 1,
    researchPercent: 150,
    tradeProfitPercent: 30,
    distanceMaintenancePercent: 100,
    numCitiesMaintenancePercent: 20,
    colonyMaintenancePercent: 30,
    corporationMaintenancePercent: 50,
    numCitiesAnarchyPercent: 6,
  },
];

export default worlds;
