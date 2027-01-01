export interface PromotionEntry {
  key: string;
  name: string;
  combatPercent?: number;
  unitCombats: {
    [name: string]: number;
  };
  promotionPrereqOr1?: string;
  neutralHealChange?: number;
  enemyHealChange?: number;
  promotionPrereqOr2?: string;
  unitCombatMods?: {
    [name: string]: number;
  };
  techPrereq?: string;
  amphib?: boolean;
  river?: boolean;
  alwaysHeal?: boolean;
  blitz?: boolean;
  enemyRoute?: boolean;
  sameTileHealChange?: number;
  adjacentTileHealChange?: number;
  hillsDefense?: number;
  hillsDoubleMove?: boolean;
  withdrawalChange?: number;
  hillsAttack?: number;
  featureDefenses?: {
    [name: string]: number;
  };
  featureDoubleMoves?: {
    [name: string]: number;
  };
  firstStrikesChange?: number;
  featureAttacks?: {
    [name: string]: number;
  };
  cityAttack?: number;
  cityDefense?: number;
  chanceFirstStrikesChange?: number;
  collateralDamageProtection?: number;
  collateralDamageChange?: number;
  bombardRateChange?: number;
  immuneToFirstStrikes?: boolean;
  visibilityChange?: number;
  moveDiscountChange?: number;
  movesChange?: number;
  promotionPrereq?: string;
  leader?: boolean;
  upgradeDiscount?: number;
  experiencePercent?: number;
  airRangeChange?: number;
  interceptChange?: number;
  evasionChange?: number;
}
export declare const promotions: PromotionEntry[];
export default promotions;
