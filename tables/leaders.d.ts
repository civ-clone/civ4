export interface LeaderEntry {
  key: string;
  name: string;
  razeCityProb?: number;
  buildUnitProb: number;
  attackOddsChangeRand: number;
  wonderConstructRand?: number;
  peaceWeightRand?: number;
  warmongerRespect?: number;
  espionageWeight?: number;
  refuseToTalkWarThreshold?: number;
  noTechTradeThreshold?: number;
  techTradeKnownPercent?: number;
  maxGoldTradePercent?: number;
  maxGoldPerTurnTradePercent?: number;
  maxWarRand?: number;
  maxWarNearbyPowerRatio?: number;
  maxWarDistantPowerRatio?: number;
  limitedWarRand?: number;
  limitedWarPowerRatio?: number;
  dogpileWarRand?: number;
  makePeaceRand?: number;
  declareWarTradeRand?: number;
  demandRebukedSneakProb?: number;
  demandRebukedWarProb?: number;
  baseAttackOddsChange?: number;
  worseRankDifferenceAttitudeChange?: number;
  closeBordersAttitudeChange?: number;
  lostWarAttitudeChange?: number;
  atWarAttitudeDivisor?: number;
  atWarAttitudeChangeLimit?: number;
  atPeaceAttitudeDivisor?: number;
  atPeaceAttitudeChangeLimit?: number;
  sameReligionAttitudeChange?: number;
  sameReligionAttitudeDivisor?: number;
  sameReligionAttitudeChangeLimit?: number;
  differentReligionAttitudeChange?: number;
  differentReligionAttitudeDivisor?: number;
  differentReligionAttitudeChangeLimit?: number;
  bonusTradeAttitudeDivisor?: number;
  bonusTradeAttitudeChangeLimit?: number;
  openBordersAttitudeDivisor?: number;
  openBordersAttitudeChangeLimit?: number;
  defensivePactAttitudeDivisor?: number;
  defensivePactAttitudeChangeLimit?: number;
  shareWarAttitudeChange?: number;
  shareWarAttitudeDivisor?: number;
  shareWarAttitudeChangeLimit?: number;
  favoriteCivicAttitudeChange?: number;
  favoriteCivicAttitudeDivisor?: number;
  favoriteCivicAttitudeChangeLimit?: number;
  demandTributeAttitudeThreshold?: string;
  noGiveHelpAttitudeThreshold?: string;
  techRefuseAttitudeThreshold?: string;
  strategicBonusRefuseAttitudeThreshold?: string;
  happinessBonusRefuseAttitudeThreshold?: string;
  healthBonusRefuseAttitudeThreshold?: string;
  mapRefuseAttitudeThreshold?: string;
  declareWarRefuseAttitudeThreshold?: string;
  declareWarThemRefuseAttitudeThreshold?: string;
  stopTradingRefuseAttitudeThreshold?: string;
  stopTradingThemRefuseAttitudeThreshold?: string;
  adoptCivicRefuseAttitudeThreshold?: string;
  convertReligionRefuseAttitudeThreshold?: string;
  openBordersRefuseAttitudeThreshold?: string;
  defensivePactRefuseAttitudeThreshold?: string;
  permanentAllianceRefuseAttitudeThreshold?: string;
  vassalRefuseAttitudeThreshold?: string;
  vassalPowerModifier?: number;
  freedomAppreciation?: number;
  favoriteCivic?: string;
  traits?: {
    [name: string]: number;
  };
  flavors?: {
    [name: string]: number;
  };
  contactRands?: {
    [name: string]: number;
  };
  contactDelays?: {
    [name: string]: number;
  };
  memoryDecays?: {
    [name: string]: number;
  };
  memoryAttitudePercents?: {
    [name: string]: number;
  };
  noWarAttitudeProbs?: {
    [name: string]: number;
  };
  baseAttitude?: number;
  basePeaceWeight?: number;
  betterRankDifferenceAttitudeChange?: number;
  favoriteReligion?: string;
  maxWarMinAdjacentLandPercent?: number;
  improvementWeightModifiers?: {
    [name: string]: number;
  };
}
export declare const leaders: LeaderEntry[];
export default leaders;
