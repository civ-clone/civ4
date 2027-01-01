export interface YieldEntry {
  key: string;
  name: string;
  hillsChange?: number;
  lakeChange?: number;
  minCity: number;
  goldenAgeYield?: number;
  goldenAgeYieldThreshold?: number;
  tradeModifier?: number;
}
export declare const yields: YieldEntry[];
export default yields;
