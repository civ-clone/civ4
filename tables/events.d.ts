export interface EventEntry {
  key: string;
  name: string;
  pickCity?: boolean;
  gold?: number;
  aiValue: number;
  featureType?: string;
  featureChange?: number;
  hurryAnger?: number;
  techFlavors?: {
    [name: string]: number;
  };
  techPercent?: number;
  techMinTurnsLeft?: number;
  techCostPercent?: number;
  additionalEvents?: {
    [name: string]: number;
  };
  food?: number;
  randomGold?: number;
  routeChange?: number;
  unitExperience?: number;
  bonusRevealed?: string;
  convertOwnCities?: number;
  maxNumReligions?: number;
  convertOtherCities?: number;
  unitClass?: string;
  numFreeUnits?: number;
  buildingClass?: string;
  buildingChange?: number;
  isNews?: boolean;
  pickOtherPlayerCity?: boolean;
  foodPercent?: number;
  ourAttitudeModifier?: number;
  attitudeModifier?: number;
  goldToPlayer?: boolean;
  revoltTurns?: number;
  populationChange?: number;
  clearEvents?: {
    [name: string]: number;
  };
  quest?: boolean;
  global?: boolean;
  ownCallback?: string;
  ownCanDo?: string;
  espionagePoints?: number;
  tech?: string;
  unitImmobileTurns?: number;
  ownExpire?: string;
  happy?: number;
  plotExtraYields?: {
    [name: string]: number;
  };
  health?: number;
  freeSpecialistCounts?: {
    [name: string]: number;
  };
  theirEnemyAttitudeModifier?: number;
  improvementChange?: number;
  goldenAge?: boolean;
  bonusType?: string;
  bonusChange?: number;
  routeType?: string;
  culture?: number;
  prereqTech?: string;
  minPillage?: number;
  maxPillage?: number;
  bonusGift?: string;
  improvementType?: string;
  disbandUnit?: boolean;
  buildingExtraCommerces?: {
    buildingClass: string;
    commerceType: string;
    extraCommerce: number;
  }[];
  buildingExtraYields?: {
    buildingClass: string;
    yieldType: string;
    extraYield: number;
  }[];
  unitCombatPromotions?: {
    [name: string]: string;
  };
  freeUnitSupport?: number;
  inflationMod?: number;
  buildingExtraHappies?: {
    [name: string]: number;
  };
  spaceProductionMod?: number;
  happyTurns?: number;
  unitClassPromotions?: {
    [name: string]: string;
  };
  buildingExtraHealths?: {
    [name: string]: number;
  };
  declareWar?: boolean;
}
export declare const events: EventEntry[];
export default events;
