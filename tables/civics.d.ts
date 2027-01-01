export interface CivicEntry {
  key: string;
  name: string;
  civicOptionType: string;
  anarchyLength: number;
  upkeep?: string;
  techPrereq?: string;
  happyPerMilitaryUnit?: number;
  largestCityHappiness?: number;
  specialistExtraCommerces?: {
    research: number;
  };
  militaryProductionModifier?: number;
  warWearinessModifier?: number;
  hurrys?: {
    [name: string]: number;
  };
  improvementYieldChanges?: {
    improvementType: string;
    improvementYields: {
      production?: number;
      commerce?: number;
      food?: number;
    };
  }[];
  freeExperience?: number;
  baseFreeUnits?: number;
  freeUnitsPopulationPercent?: number;
  capitalYieldModifiers?: {
    production: number;
    commerce: number;
  };
  maxConscript?: number;
  commerceModifiers?: {
    espionage?: number;
    culture?: number;
    research?: number;
  };
  buildingHappinessChanges?: {
    [name: string]: number;
  };
  workerSpeedModifier?: number;
  specialistValids?: {
    [name: string]: number;
  };
  improvementUpgradeRateModifier?: number;
  civicPercentAnger?: number;
  freeSpecialist?: number;
  noForeignTrade?: boolean;
  noForeignCorporations?: boolean;
  corporationMaintenanceModifier?: number;
  tradeRoutes?: number;
  distanceMaintenanceModifier?: number;
  noCorporations?: boolean;
  yieldModifiers?: {
    production: number;
  };
  extraHealth?: number;
  buildingHealthChanges?: {
    [name: string]: number;
  };
  stateReligion?: boolean;
  stateReligionBuildingProductionModifier?: number;
  specialBuildingNotRequireds?: {
    [name: string]: number;
  };
  noNonStateReligionSpread?: boolean;
  stateReligionFreeExperience?: number;
  stateReligionGreatPeopleRateModifier?: number;
  goldPerMilitaryUnit?: number;
  nonStateReligionHappiness?: number;
}
export declare const civics: CivicEntry[];
export default civics;
