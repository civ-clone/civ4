export interface TerrainEntry {
  key: string;
  name: string;
  yields?: {
    food: number;
    production?: number;
    commerce?: number;
  };
  riverYieldChange?: {
    commerce: number;
  };
  found?: boolean;
  movement: number;
  seeFrom?: number;
  seeThrough?: number;
  buildModifier?: number;
  water?: boolean;
  defense?: number;
  graphicalOnly?: boolean;
}
export declare const terrains: TerrainEntry[];
export default terrains;
