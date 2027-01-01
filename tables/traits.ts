// Made by tools/make-tables.py from Beyond the Sword 3.19: change that, not this.

export interface TraitEntry {
  key: string;
  name: string;
  maxAnarchy?: number;
  greatPeopleRateModifier?: number;
  freePromotions?: { [name: string]: number };
  freePromotionUnitCombats?: { [name: string]: number };
  health?: number;
  maxGlobalBuildingProductionModifier?: number;
  maxTeamBuildingProductionModifier?: number;
  maxPlayerBuildingProductionModifier?: number;
  commerceChanges?: { culture: number };
  extraYieldThresholds?: { commerce: number };
  upkeepModifier?: number;
  happiness?: number;
  levelExperienceModifier?: number;
  greatGeneralRateModifier?: number;
}

export const traits: TraitEntry[] = [
  {
    key: 'Philosophical',
    name: 'Philosophical',
    maxAnarchy: -1,
    greatPeopleRateModifier: 100,
  },
  {
    key: 'Aggressive',
    name: 'Aggressive',
    maxAnarchy: -1,
    freePromotions: {
      CombatI: 1,
    },
    freePromotionUnitCombats: {
      Melee: 1,
      Gun: 1,
    },
  },
  {
    key: 'Spiritual',
    name: 'Spiritual',
  },
  {
    key: 'Expansive',
    name: 'Expansive',
    health: 2,
    maxAnarchy: -1,
  },
  {
    key: 'Industrious',
    name: 'Industrious',
    maxAnarchy: -1,
    maxGlobalBuildingProductionModifier: 50,
    maxTeamBuildingProductionModifier: 50,
    maxPlayerBuildingProductionModifier: 50,
  },
  {
    key: 'Creative',
    name: 'Creative',
    maxAnarchy: -1,
    commerceChanges: {
      culture: 2,
    },
  },
  {
    key: 'Financial',
    name: 'Financial',
    maxAnarchy: -1,
    extraYieldThresholds: {
      commerce: 2,
    },
  },
  {
    key: 'Organized',
    name: 'Organized',
    maxAnarchy: -1,
    upkeepModifier: -50,
  },
  {
    key: 'Charismatic',
    name: 'Charismatic',
    happiness: 1,
    maxAnarchy: -1,
    levelExperienceModifier: -25,
  },
  {
    key: 'Protective',
    name: 'Protective',
    maxAnarchy: -1,
    freePromotions: {
      CityGarrisonI: 1,
      DrillI: 1,
    },
    freePromotionUnitCombats: {
      Archer: 1,
      Gun: 1,
    },
  },
  {
    key: 'Imperialistic',
    name: 'Imperialistic',
    maxAnarchy: -1,
    greatGeneralRateModifier: 100,
  },
];

export default traits;
