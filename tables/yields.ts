// Made by tools/make-tables.py from Beyond the Sword 3.19: change that, not this.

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

export const yields: YieldEntry[] = [
  {
    key: 'Food',
    name: 'Food',
    hillsChange: -1,
    lakeChange: 1,
    minCity: 2,
  },
  {
    key: 'Production',
    name: 'Production',
    hillsChange: 1,
    minCity: 1,
    goldenAgeYield: 1,
    goldenAgeYieldThreshold: 1,
  },
  {
    key: 'Commerce',
    name: 'Commerce',
    minCity: 1,
    tradeModifier: 100,
    goldenAgeYield: 1,
    goldenAgeYieldThreshold: 1,
  },
];

export default yields;
