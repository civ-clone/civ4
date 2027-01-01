export interface ImprovementEntry {
  key: string;
  name: string;
  airBombDefense: number;
  graphicalOnly?: boolean;
  goody?: boolean;
  tilesPerGoody?: number;
  goodyRange?: number;
  terrainMakesValids?: {
    [name: string]: number;
  };
  featureMakesValids?: {
    [name: string]: number;
  };
  prereqNatureYields?: {
    food: number;
  };
  irrigatedYieldChange?: {
    food: number;
  };
  freshWaterMakesValid?: boolean;
  requiresFlatlands?: boolean;
  requiresIrrigation?: boolean;
  carriesIrrigation?: boolean;
  pillageGold?: number;
  bonusTypeStructs?: {
    bonusType: string;
    bonusMakesValid: boolean;
    bonusTrade: boolean;
    yieldChanges: {
      food?: number;
      production?: number;
      commerce?: number;
    };
    discoverRand?: number;
  }[];
  techYieldChanges?: {
    prereqTech: string;
    techYields: {
      food?: number;
      production?: number;
      commerce?: number;
    };
  }[];
  water?: boolean;
  yieldChanges?: {
    production?: number;
    food?: number;
    commerce?: number;
  };
  hillsMakesValid?: boolean;
  routeYieldChanges?: {
    routeType: string;
    routeYields: {
      production: number;
    };
  }[];
  riverSideYieldChange?: {
    commerce: number;
  };
  requiresFeature?: boolean;
  riverSideMakesValid?: boolean;
  requiresRiverSide?: boolean;
  upgradeTime?: number;
  improvementUpgrade?: string;
  improvementPillage?: string;
  actsAsCity?: boolean;
  defenseModifier?: number;
  outsideBorders?: boolean;
  featureGrowth?: number;
  happiness?: number;
}
export declare const improvements: ImprovementEntry[];
export default improvements;
