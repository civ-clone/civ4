export interface CultureLevelEntry {
  key: string;
  name: string;
  cityDefenseModifier?: number;
  speedThresholds?: {
    [name: string]: number;
  };
}
export declare const cultureLevels: CultureLevelEntry[];
export default cultureLevels;
