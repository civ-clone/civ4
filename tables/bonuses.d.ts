export interface BonusEntry {
  key: string;
  name: string;
  bonusClassType: string;
  techReveal?: string;
  techCityTrade?: string;
  yieldChanges?: {
    production?: number;
    food?: number;
    commerce?: number;
  };
  aiTradeModifier?: number;
  placementOrder?: number;
  constAppearance?: number;
  minAreaSize?: number;
  rands?: {
    randApp1: number;
    randApp2: number;
  };
  player?: number;
  hills?: boolean;
  terrainBooleans?: {
    [name: string]: number;
  };
  unique?: number;
  tilesPer?: number;
  flatlands?: boolean;
  noRiverSide?: boolean;
  normalize?: boolean;
  minLandPercent?: number;
  featureBooleans?: {
    [name: string]: number;
  };
  featureTerrainBooleans?: {
    [name: string]: number;
  };
  health?: number;
  area?: boolean;
  maxLatitude?: number;
  minLatitude?: number;
  happiness?: number;
  groupRange?: number;
  groupRand?: number;
  techObsolete?: string;
}
export declare const bonuses: BonusEntry[];
export default bonuses;
