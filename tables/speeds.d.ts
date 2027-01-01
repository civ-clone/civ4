export interface SpeedEntry {
  key: string;
  name: string;
  growthPercent: number;
  trainPercent: number;
  constructPercent: number;
  createPercent: number;
  researchPercent: number;
  buildPercent: number;
  improvementPercent: number;
  greatPeoplePercent: number;
  culturePercent: number;
  anarchyPercent: number;
  barbPercent: number;
  featureProductionPercent: number;
  unitDiscoverPercent: number;
  unitHurryPercent: number;
  unitTradePercent: number;
  unitGreatWorkPercent: number;
  goldenAgePercent: number;
  hurryPercent: number;
  hurryConscriptAngerPercent: number;
  inflationPercent: number;
  inflationOffset: number;
  victoryDelayPercent: number;
  gameTurn: {
    monthIncrement: number;
    turnsPerIncrement: number;
  }[];
}
export declare const speeds: SpeedEntry[];
export default speeds;
