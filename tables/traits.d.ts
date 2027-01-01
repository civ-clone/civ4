export interface TraitEntry {
  key: string;
  name: string;
  maxAnarchy?: number;
  greatPeopleRateModifier?: number;
  freePromotions?: {
    [name: string]: number;
  };
  freePromotionUnitCombats?: {
    [name: string]: number;
  };
  health?: number;
  maxGlobalBuildingProductionModifier?: number;
  maxTeamBuildingProductionModifier?: number;
  maxPlayerBuildingProductionModifier?: number;
  commerceChanges?: {
    culture: number;
  };
  extraYieldThresholds?: {
    commerce: number;
  };
  upkeepModifier?: number;
  happiness?: number;
  levelExperienceModifier?: number;
  greatGeneralRateModifier?: number;
}
export declare const traits: TraitEntry[];
export default traits;
