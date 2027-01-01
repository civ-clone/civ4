export interface UpkeepEntry {
  key: string;
  name: string;
  populationPercent: number;
  cityPercent: number;
}
export declare const upkeeps: UpkeepEntry[];
export default upkeeps;
