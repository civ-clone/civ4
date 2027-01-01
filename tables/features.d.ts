export interface FeatureEntry {
  key: string;
  name: string;
  movement: number;
  impassable?: boolean;
  terrainBooleans?: {
    [name: string]: number;
  };
  yieldChanges?: {
    food?: number;
    commerce?: number;
    production?: number;
  };
  seeThrough?: number;
  healthPercent?: number;
  defense?: number;
  growth?: number;
  appearance?: number;
  noCoast?: boolean;
  noRiver?: boolean;
  noAdjacent?: boolean;
  requiresFlatlands?: boolean;
  addsFreshWater?: boolean;
  noCity?: boolean;
  noImprovement?: boolean;
  riverYieldChange?: {
    commerce: number;
  };
  requiresRiver?: boolean;
  disappearance?: number;
}
export declare const features: FeatureEntry[];
export default features;
