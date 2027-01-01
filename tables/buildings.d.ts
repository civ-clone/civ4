export interface BuildingEntry {
  key: string;
  name: string;
  buildingClass: string;
  capital?: boolean;
  governmentCenter?: boolean;
  nukeImmune?: boolean;
  cost: number;
  hurryCostModifier?: number;
  citiesPrereq?: number;
  happiness?: number;
  yieldChanges?: {
    commerce?: number;
    food?: number;
  };
  commerceChanges?: {
    espionage: number;
  };
  obsoleteSafeCommerceChanges?: {
    culture: number;
  };
  greatPeopleUnitClass?: string;
  greatPeopleRateChange?: number;
  asset?: number;
  commerceChangeDoubleTimes?: {
    culture: number;
  };
  prereqBuildingClasses?: {
    [name: string]: number;
  };
  buildingClassNeededs?: {
    [name: string]: number;
  };
  flavors?: {
    [name: string]: number;
  };
  maxStartEra?: string;
  prereqTech?: string;
  teamShare?: boolean;
  conquestProb?: number;
  commerceChangeOriginalOwners?: {
    culture: number;
  };
  bonusProductionModifiers?: {
    [name: string]: number;
  };
  obsoleteTech?: string;
  productionTraits?: {
    [name: string]: number;
  };
  defense?: number;
  bombardDefense?: number;
  powerRating?: number;
  freePromotion?: string;
  tradeRoutes?: number;
  commerceModifiers?: {
    espionage?: number;
    gold?: number;
    culture?: number;
    research?: number;
  };
  unitCombatFreeExperiences?: {
    [name: string]: number;
  };
  domainFreeExperiences?: {
    [name: string]: number;
  };
  maintenanceModifier?: number;
  airModifier?: number;
  specialBuildingType?: string;
  nukeModifier?: number;
  freeStartEra?: string;
  foodKept?: number;
  bonusHealthChanges?: {
    [name: string]: number;
  };
  techTypes?: string[];
  health?: number;
  healRateChange?: number;
  buildingOnlyHealthy?: boolean;
  water?: boolean;
  minAreaSize?: number;
  seaPlotYieldChanges?: {
    food?: number;
    commerce?: number;
    production?: number;
  };
  tradeRouteModifier?: number;
  foreignTradeRouteModifier?: number;
  domainProductionModifiers?: {
    [name: string]: number;
  };
  airlift?: number;
  airUnitCapacity?: number;
  yieldModifiers?: {
    production: number;
  };
  specialistCounts?: {
    [name: string]: number;
  };
  bonusHappinessChanges?: {
    [name: string]: number;
  };
  powerYieldModifiers?: {
    production: number;
  };
  powerBonus?: string;
  dirtyPower?: boolean;
  power?: boolean;
  river?: boolean;
  nukeExplosionRand?: number;
  freeSpecialistCounts?: {
    [name: string]: number;
  };
  happinessTraits?: {
    [name: string]: number;
  };
  neverCapture?: boolean;
  spaceProductionModifier?: number;
  commerceHappinesses?: {
    culture: number;
  };
  greatPeopleRateModifier?: number;
  hurryAngerModifier?: number;
  warWearinessModifier?: number;
  riverPlotYieldChanges?: {
    production: number;
  };
  espionageDefense?: number;
  religionType?: string;
  prereqReligion?: string;
  stateReligionHappiness?: number;
  holyCity?: string;
  globalReligionCommerce?: string;
  religionChanges?: {
    [name: string]: number;
  };
  levelPrereq?: number;
  militaryProductionModifier?: number;
  noUnhappiness?: boolean;
  noBonus?: string;
  noUnhealthyPopulation?: boolean;
  improvementFreeSpecialists?: {
    [name: string]: number;
  };
  bonusYieldModifiers?: {
    bonusType: string;
    yieldModifiers: {
      production: number;
    };
  }[];
  experience?: number;
  globalWarWearinessModifier?: number;
  civicOption?: string;
  freeBuilding?: string;
  coastalTradeRoutes?: number;
  globalHealth?: number;
  globalPopulationChange?: number;
  globalSeaPlotYieldChanges?: {
    commerce: number;
  };
  freeTechs?: number;
  globalGreatPeopleRateModifier?: number;
  specialistYieldChanges?: {
    specialistType: string;
    yieldChanges: {
      production: number;
    };
  }[];
  workerSpeedModifier?: number;
  allCityDefense?: number;
  specialistExtraCommerces?: {
    culture: number;
  };
  stateReligionCommerces?: {
    culture?: number;
    gold?: number;
    research?: number;
  };
  areaHappiness?: number;
  goldenAge?: boolean;
  globalHurryModifier?: number;
  areaFreeSpecialist?: number;
  freeBonus?: string;
  numFreeBonuses?: number;
  areaCleanPower?: boolean;
  globalExperience?: number;
  victoryPrereq?: string;
  diploVoteType?: string;
  forceTeamVoteEligible?: boolean;
  teamsPrereq?: number;
  maxLatitude?: number;
  globalSpaceProductionModifier?: number;
  borderObstacle?: boolean;
  domesticGreatGeneralRateModifier?: number;
  enemyWarWearinessModifier?: number;
  goldenAgeModifier?: number;
  anarchyModifier?: number;
  foundsCorporation?: string;
  globalCorporationCommerce?: string;
  stateReligion?: boolean;
}
export declare const buildings: BuildingEntry[];
export default buildings;
