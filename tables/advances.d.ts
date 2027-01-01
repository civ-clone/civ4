export interface AdvanceEntry {
  key: string;
  name: string;
  cost: number;
  era: string;
  trade?: boolean;
  goodyTech?: boolean;
  orPrereqs?: string[];
  andPrereqs?: string[];
  commerceFlexible?: {
    culture: number;
  };
  vassalTrading?: boolean;
  firstFreeUnitClass?: string;
  irrigation?: boolean;
  defensivePactTrading?: boolean;
  firstFreeTechs?: number;
  tradeRoutes?: number;
  permanentAllianceTrading?: boolean;
  waterWork?: boolean;
  terrainTrades?: {
    [name: string]: number;
  };
  riverTrade?: boolean;
  openBordersTrading?: boolean;
  featureProductionModifier?: number;
  techTrading?: boolean;
  goldTrading?: boolean;
  mapTrading?: boolean;
  ignoreIrrigation?: boolean;
  health?: number;
  bridgeBuilding?: boolean;
  extraWaterSeeFrom?: boolean;
  workerSpeedModifier?: number;
  domainExtraMoves?: {
    [name: string]: number;
  };
  mapVisible?: boolean;
  happiness?: number;
  repeat?: boolean;
}
export declare const advances: AdvanceEntry[];
export default advances;
