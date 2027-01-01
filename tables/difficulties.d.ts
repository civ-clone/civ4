export interface DifficultyEntry {
  key: string;
  name: string;
  freeWinsVsBarbs?: number;
  animalAttackProb: number;
  startingLocPercent: number;
  freeUnits: number;
  unitCostPercent: number;
  researchPercent: number;
  distanceMaintenancePercent: number;
  numCitiesMaintenancePercent: number;
  maxNumCitiesMaintenance: number;
  colonyMaintenancePercent: number;
  maxColonyMaintenance: number;
  corporationMaintenancePercent: number;
  civicUpkeepPercent: number;
  inflationPercent: number;
  healthBonus: number;
  happyBonus: number;
  attitudeChange?: number;
  noTechTradeModifier: number;
  techTradeKnownModifier?: number;
  unownedTilesPerGameAnimal: number;
  unownedTilesPerBarbarianUnit: number;
  unownedWaterTilesPerBarbarianUnit: number;
  unownedTilesPerBarbarianCity: number;
  barbarianCreationTurnsElapsed: number;
  barbarianCityCreationTurnsElapsed: number;
  barbarianCityCreationProb: number;
  animalBonus?: number;
  barbarianBonus?: number;
  barbarianDefenders: number;
  goodies: string[];
  freeTechs?: {
    [name: string]: number;
  };
  aiFreeTechs?: {
    [name: string]: number;
  };
}
export declare const difficulties: DifficultyEntry[];
export default difficulties;
