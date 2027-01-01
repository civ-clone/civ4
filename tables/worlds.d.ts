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
export declare const worlds: WorldEntry[];
export default worlds;
