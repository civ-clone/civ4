export interface UnitEntry {
  key: string;
  name: string;
  class: string;
  domain: string;
  defaultUnitAI: string;
  animal?: boolean;
  noDefensiveBonus?: boolean;
  unitAIs?: {
    [name: string]: number;
  };
  cost?: number;
  moves: number;
  combat?: number;
  combatLimit?: number;
  xpValueAttack?: number;
  xpValueDefense?: number;
  terrainNatives?: {
    [name: string]: number;
  };
  asset: number;
  powerRating?: number;
  featureNatives?: {
    [name: string]: number;
  };
  capture?: string;
  food?: boolean;
  found?: boolean;
  productionTraits?: {
    [name: string]: number;
  };
  builds?: {
    [name: string]: number;
  };
  workRate?: number;
  special?: string;
  combatType?: string;
  noBadGoodies?: boolean;
  onlyDefensive?: boolean;
  militarySupport?: boolean;
  militaryProduction?: boolean;
  unitClassUpgrades?: {
    [name: string]: number;
  };
  prereqTech?: string;
  animalCombat?: number;
  ignoreTerrainCost?: boolean;
  freePromotions?: {
    [name: string]: number;
  };
  rivalTerritory?: boolean;
  spy?: boolean;
  counterSpy?: boolean;
  invisible?: boolean;
  flavors?: {
    [name: string]: number;
  };
  corporationSpreads?: {
    [name: string]: number;
  };
  prereqCorporation?: string;
  religionSpreads?: {
    [name: string]: number;
  };
  prereqReligion?: string;
  prereqBuilding?: string;
  militaryHappiness?: boolean;
  pillage?: boolean;
  cityDefense?: number;
  conscription?: number;
  cultureGarrison?: number;
  unitCombatMods?: {
    [name: string]: number;
  };
  bonusType?: string;
  cityAttack?: number;
  prereqBonuses?: string[];
  unitClassDefenseMods?: {
    [name: string]: number;
  };
  techTypes?: string[];
  firstStrikes?: number;
  firstStrikeImmune?: boolean;
  ignoreBuildingDefense?: boolean;
  unitClassAttackMods?: {
    [name: string]: number;
  };
  interceptionProbability?: number;
  airRange?: number;
  chanceFirstStrikes?: number;
  dropRange?: number;
  evasionProbability?: number;
  hillsDefense?: number;
  collateralDamage?: number;
  collateralDamageLimit?: number;
  collateralDamageMaxUnits?: number;
  withdrawalProb?: number;
  flankingStrikes?: {
    [name: string]: number;
  };
  unitCombatTargets?: {
    [name: string]: number;
  };
  noCapture?: boolean;
  unitCombatCollateralImmunes?: {
    [name: string]: number;
  };
  bombardRate?: number;
  needsBonusNearby?: boolean;
  terrainImpassables?: {
    [name: string]: number;
  };
  terrainPassableTechs?: {
    [name: string]: string;
  };
  minAreaSize?: number;
  domainCargo?: string;
  cargo?: number;
  specialCargo?: string;
  hiddenNationality?: boolean;
  alwaysHostile?: boolean;
  seesInvisibleAs?: string;
  invisibleAs?: string;
  canMoveImpassable?: boolean;
  airUnitCap?: number;
  airCombat?: number;
  airCombatLimit?: number;
  bombRate?: number;
  domainMods?: {
    [name: string]: number;
  };
  suicide?: boolean;
  nukeRange?: number;
  nukeImmune?: boolean;
  goldenAge?: boolean;
  greatPeoples?: {
    [name: string]: number;
  };
  buildings?: {
    [name: string]: number;
  };
  baseDiscover?: number;
  discoverMultiplier?: number;
  greatWorkCulture?: number;
  baseTrade?: number;
  tradeMultiplier?: number;
  baseHurry?: number;
  hurryMultiplier?: number;
  leaderPromotion?: string;
  leaderExperience?: number;
  espionagePoints?: number;
}
export declare const units: UnitEntry[];
export default units;
