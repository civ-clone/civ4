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
export declare const eras: EraEntry[];
export default eras;
