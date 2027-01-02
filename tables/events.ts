// Made by tools/make-tables.py from Beyond the Sword 3.19: change that, not this.

export interface EventEntry {
  key: string;
  name: string;
  pickCity?: boolean;
  gold?: number;
  aiValue: number;
  featureType?: string;
  featureChange?: number;
  hurryAnger?: number;
  techFlavors?: { [name: string]: number };
  techPercent?: number;
  techMinTurnsLeft?: number;
  techCostPercent?: number;
  additionalEvents?: { [name: string]: number };
  food?: number;
  randomGold?: number;
  routeChange?: number;
  unitExperience?: number;
  bonusRevealed?: string;
  convertOwnCities?: number;
  maxNumReligions?: number;
  convertOtherCities?: number;
  unitClass?: string;
  numFreeUnits?: number;
  buildingClass?: string;
  buildingChange?: number;
  isNews?: boolean;
  pickOtherPlayerCity?: boolean;
  foodPercent?: number;
  ourAttitudeModifier?: number;
  attitudeModifier?: number;
  goldToPlayer?: boolean;
  revoltTurns?: number;
  populationChange?: number;
  clearEvents?: { [name: string]: number };
  quest?: boolean;
  global?: boolean;
  ownCallback?: string;
  ownCanDo?: string;
  espionagePoints?: number;
  tech?: string;
  unitImmobileTurns?: number;
  ownExpire?: string;
  happy?: number;
  plotExtraYields?: { [name: string]: number };
  health?: number;
  freeSpecialistCounts?: { [name: string]: number };
  theirEnemyAttitudeModifier?: number;
  improvementChange?: number;
  goldenAge?: boolean;
  bonusType?: string;
  bonusChange?: number;
  routeType?: string;
  culture?: number;
  prereqTech?: string;
  minPillage?: number;
  maxPillage?: number;
  bonusGift?: string;
  improvementType?: string;
  disbandUnit?: boolean;
  buildingExtraCommerces?: {
    buildingClass: string;
    commerceType: string;
    extraCommerce: number;
  }[];
  buildingExtraYields?: {
    buildingClass: string;
    yieldType: string;
    extraYield: number;
  }[];
  unitCombatPromotions?: { [name: string]: string };
  freeUnitSupport?: number;
  inflationMod?: number;
  buildingExtraHappies?: { [name: string]: number };
  spaceProductionMod?: number;
  happyTurns?: number;
  unitClassPromotions?: { [name: string]: string };
  buildingExtraHealths?: { [name: string]: number };
  declareWar?: boolean;
}

export const events: EventEntry[] = [
  {
    key: 'ForestFire1',
    name: 'Forest Fire 1',
    pickCity: true,
    gold: -10,
    aiValue: 1000,
  },
  {
    key: 'ForestFire2',
    name: 'Forest Fire 2',
    pickCity: true,
    gold: -4,
    featureType: 'Forest',
    featureChange: -1,
    aiValue: 1000,
  },
  {
    key: 'ForestFire3',
    name: 'Forest Fire 3',
    pickCity: true,
    hurryAnger: 1,
    featureType: 'Forest',
    featureChange: -1,
    aiValue: 1000,
  },
  {
    key: 'CityRuins1',
    name: 'City Ruins 1',
    techFlavors: {
      Military: 1,
      Religion: 1,
      Production: 1,
      Gold: 1,
      Science: 1,
      Culture: 1,
      Growth: 1,
      Espionage: 1,
    },
    techPercent: 15,
    techMinTurnsLeft: 4,
    aiValue: 1000,
  },
  {
    key: 'CityRuins2',
    name: 'City Ruins 2',
    techFlavors: {
      Military: 1,
      Religion: 1,
      Production: 1,
      Gold: 1,
      Science: 1,
      Culture: 1,
      Growth: 1,
      Espionage: 1,
    },
    techPercent: 15,
    techCostPercent: 5,
    techMinTurnsLeft: 4,
    additionalEvents: {
      CityRuins3: 50,
    },
    aiValue: 1000,
  },
  {
    key: 'CityRuins3',
    name: 'City Ruins 3',
    techFlavors: {
      Military: 1,
      Religion: 1,
      Production: 1,
      Gold: 1,
      Science: 1,
      Culture: 1,
      Growth: 1,
      Espionage: 1,
    },
    techPercent: 15,
    techMinTurnsLeft: 4,
    aiValue: 1000,
  },
  {
    key: 'HappyHunting1',
    name: 'Happy Hunting 1',
    pickCity: true,
    food: 8,
    aiValue: 1000,
  },
  {
    key: 'MotherLode1',
    name: 'Mother Lode 1',
    gold: 100,
    randomGold: 100,
    aiValue: 1000,
  },
  {
    key: 'WashedOut1',
    name: 'Washed Out 1',
    routeChange: -1,
    aiValue: 1000,
  },
  {
    key: 'WashedOut2',
    name: 'Washed Out 2',
    gold: -20,
    aiValue: 1000,
  },
  {
    key: 'AtTheSword1',
    name: 'At The Sword 1',
    unitExperience: 3,
    aiValue: 1000,
  },
  {
    key: 'ManNamedJed1',
    name: 'Man Named Jed 1',
    aiValue: 1000,
  },
  {
    key: 'ManNamedJed2',
    name: 'Man Named Jed 2',
    gold: -10,
    bonusRevealed: 'Oil',
    aiValue: 1000,
  },
  {
    key: 'InspiredMission1',
    name: 'Inspired Mission 1',
    convertOwnCities: 4,
    maxNumReligions: 1,
    aiValue: 1000,
  },
  {
    key: 'InspiredMission2',
    name: 'Inspired Mission 2',
    gold: -10,
    convertOwnCities: 4,
    convertOtherCities: 1,
    maxNumReligions: 1,
    aiValue: 1000,
  },
  {
    key: 'InspiredMission3',
    name: 'Inspired Mission 3',
    gold: -25,
    convertOwnCities: 4,
    convertOtherCities: 4,
    maxNumReligions: 1,
    aiValue: 1000,
  },
  {
    key: 'HymnsAndSculptures1',
    name: 'Hymns And Sculptures 1',
    pickCity: true,
    unitClass: 'GreatArtist',
    numFreeUnits: 1,
    aiValue: 1000,
  },
  {
    key: 'CarelessApprentice1',
    name: 'Careless Apprentice 1',
    pickCity: true,
    gold: -50,
    aiValue: 1000,
  },
  {
    key: 'CarelessApprentice2',
    name: 'Careless Apprentice 2',
    pickCity: true,
    gold: -10,
    buildingClass: 'Forge',
    buildingChange: -1,
    aiValue: 1000,
  },
  {
    key: 'CarelessApprentice3',
    name: 'Careless Apprentice 3',
    pickCity: true,
    buildingClass: 'Forge',
    buildingChange: -1,
    hurryAnger: 1,
    aiValue: 1000,
  },
  {
    key: 'Famine1',
    name: 'Famine 1',
    aiValue: 1000,
  },
  {
    key: 'Famine2',
    name: 'Famine 2',
    isNews: true,
    pickCity: true,
    pickOtherPlayerCity: true,
    foodPercent: -50,
    ourAttitudeModifier: 1,
    attitudeModifier: 1,
    aiValue: 1000,
  },
  {
    key: 'Famine3',
    name: 'Famine 3',
    isNews: true,
    pickCity: true,
    pickOtherPlayerCity: true,
    gold: -10,
    goldToPlayer: true,
    foodPercent: -100,
    ourAttitudeModifier: 3,
    attitudeModifier: 3,
    aiValue: 1000,
  },
  {
    key: 'SlaveRevolt1',
    name: 'Slave Revolt 1',
    pickCity: true,
    hurryAnger: 1,
    revoltTurns: 1,
    populationChange: -2,
    clearEvents: {
      SlaveRevolt3: 100,
    },
    aiValue: 1000,
  },
  {
    key: 'SlaveRevolt2',
    name: 'Slave Revolt 2',
    pickCity: true,
    gold: -10,
    revoltTurns: 1,
    populationChange: -1,
    clearEvents: {
      SlaveRevolt3: 100,
    },
    aiValue: 1000,
  },
  {
    key: 'SlaveRevolt3',
    name: 'Slave Revolt 3',
    pickCity: true,
    revoltTurns: 1,
    clearEvents: {
      SlaveRevolt3: 40,
    },
    aiValue: 1000,
  },
  {
    key: 'BlessedSea1',
    name: 'Blessed Sea 1',
    quest: true,
    aiValue: 1000,
  },
  {
    key: 'BlessedSeaDone1',
    name: 'Blessed Sea Done 1',
    global: true,
    convertOwnCities: 20,
    clearEvents: {
      BlessedSea1: 100,
    },
    aiValue: 1000,
  },
  {
    key: 'BlessedSeaDone2',
    name: 'Blessed Sea Done 2',
    global: true,
    clearEvents: {
      BlessedSea1: 100,
    },
    ownCallback: 'applyBlessedSea2',
    ownCanDo: 'canApplyBlessedSea2',
    aiValue: 1000,
  },
  {
    key: 'BlessedSeaDone3',
    name: 'Blessed Sea Done 3',
    global: true,
    unitClass: 'GreatProphet',
    numFreeUnits: 1,
    clearEvents: {
      BlessedSea1: 100,
    },
    aiValue: 1000,
  },
  {
    key: 'AirlinerCrash1',
    name: 'Airliner Crash 1',
    ourAttitudeModifier: 1,
    attitudeModifier: 1,
    aiValue: 1000,
  },
  {
    key: 'AirlinerCrash2',
    name: 'Airliner Crash 2',
    espionagePoints: 1000,
    aiValue: 1000,
  },
  {
    key: 'AirlinerCrash3',
    name: 'Airliner Crash 3',
    tech: 'Flight',
    techPercent: 15,
    ourAttitudeModifier: -2,
    attitudeModifier: -2,
    additionalEvents: {
      AirlinerCrash4: 50,
    },
    aiValue: 1000,
  },
  {
    key: 'AirlinerCrash4',
    name: 'Airliner Crash 4',
    tech: 'Flight',
    techPercent: 20,
    aiValue: 1000,
  },
  {
    key: 'FarmBandits1',
    name: 'Farm Bandits 1',
    pickCity: true,
    gold: -10,
    clearEvents: {
      FarmBandits3: 100,
    },
    aiValue: 1000,
  },
  {
    key: 'FarmBandits2',
    name: 'Farm Bandits 2',
    pickCity: true,
    unitImmobileTurns: 2,
    food: -5,
    clearEvents: {
      FarmBandits3: 100,
    },
    aiValue: 1000,
  },
  {
    key: 'FarmBandits3',
    name: 'Farm Bandits 3',
    pickCity: true,
    food: -5,
    clearEvents: {
      FarmBandits3: 100,
    },
    aiValue: 1000,
  },
  {
    key: 'HolyMountain1',
    name: 'Holy Mountain 1',
    quest: true,
    ownExpire: 'expireHolyMountain1',
    aiValue: 1000,
  },
  {
    key: 'HolyMountainDone1',
    name: 'Holy Mountain Done 1',
    global: true,
    happy: 1,
    clearEvents: {
      HolyMountain1: 100,
    },
    aiValue: 1000,
  },
  {
    key: 'HolyMountainRevealed1',
    name: 'Holy Mountain Revealed 1',
    ownCallback: 'doHolyMountainRevealed',
    aiValue: 1000,
  },
  {
    key: 'Horticulture1',
    name: 'Horticulture 1',
    pickCity: true,
    plotExtraYields: {
      Commerce: 1,
    },
    aiValue: 1000,
  },
  {
    key: 'Horticulture2',
    name: 'Horticulture 2',
    pickCity: true,
    gold: -100,
    plotExtraYields: {
      Commerce: 1,
    },
    additionalEvents: {
      Horticulture3: 67,
    },
    aiValue: 1000,
  },
  {
    key: 'Horticulture3',
    name: 'Horticulture 3',
    pickCity: true,
    health: 3,
    freeSpecialistCounts: {
      Scientist: 1,
    },
    aiValue: 1000,
  },
  {
    key: 'Fugitive1',
    name: 'Fugitive 1',
    ourAttitudeModifier: 1,
    attitudeModifier: 1,
    additionalEvents: {
      Fugitive4: 50,
    },
    aiValue: 1000,
  },
  {
    key: 'Fugitive2',
    name: 'Fugitive 2',
    espionagePoints: 500,
    additionalEvents: {
      Fugitive5: 50,
    },
    aiValue: 1000,
  },
  {
    key: 'Fugitive3',
    name: 'Fugitive 3',
    aiValue: 1000,
  },
  {
    key: 'Fugitive4',
    name: 'Fugitive 4',
    theirEnemyAttitudeModifier: -1,
    aiValue: 1000,
  },
  {
    key: 'Fugitive5',
    name: 'Fugitive 5',
    ourAttitudeModifier: -1,
    attitudeModifier: -1,
    aiValue: 1000,
  },
  {
    key: 'Pestilence1',
    name: 'Pestilence 1',
    improvementChange: -1,
    aiValue: 1000,
  },
  {
    key: 'Marathon1',
    name: 'Marathon 1',
    goldenAge: true,
    aiValue: 1000,
  },
  {
    key: 'FauxPas1',
    name: 'Faux Pas 1',
    attitudeModifier: -1,
    aiValue: 1000,
  },
  {
    key: 'JoyousWedding1',
    name: 'Joyous Wedding 1',
    aiValue: 1000,
  },
  {
    key: 'JoyousWedding2',
    name: 'Joyous Wedding 2',
    gold: -15,
    ourAttitudeModifier: 1,
    attitudeModifier: 1,
    aiValue: 1000,
  },
  {
    key: 'JoyousWedding3',
    name: 'Joyous Wedding 3',
    gold: -60,
    ourAttitudeModifier: 3,
    attitudeModifier: 3,
    aiValue: 1000,
  },
  {
    key: 'WeddingFeud1',
    name: 'Wedding Feud 1',
    ourAttitudeModifier: -1,
    attitudeModifier: -1,
    aiValue: 1000,
  },
  {
    key: 'WeddingFeud2',
    name: 'Wedding Feud 2',
    gold: -15,
    ourAttitudeModifier: -2,
    attitudeModifier: -2,
    ownCallback: 'doWeddingFeud2',
    aiValue: 1000,
  },
  {
    key: 'WeddingFeud3',
    name: 'Wedding Feud 3',
    gold: -60,
    ourAttitudeModifier: -3,
    attitudeModifier: -3,
    ownCallback: 'doWeddingFeud3',
    ownCanDo: 'canDoWeddingFeud3',
    aiValue: 1000,
  },
  {
    key: 'LeftAtAltar1',
    name: 'Left At Altar 1',
    ourAttitudeModifier: -1,
    attitudeModifier: -1,
    aiValue: 1000,
  },
  {
    key: 'Spicy1',
    name: 'Spicy 1',
    bonusType: 'Spices',
    bonusChange: 1,
    aiValue: 1000,
  },
  {
    key: 'Spicy2',
    name: 'Spicy 2',
    gold: -20,
    featureType: 'Forest',
    featureChange: -1,
    bonusType: 'Spices',
    bonusChange: 1,
    routeType: 'Road',
    routeChange: 1,
    ownCallback: 'doSpicy2',
    aiValue: 1000,
  },
  {
    key: 'Tornado1',
    name: 'Tornado 1',
    improvementChange: -1,
    aiValue: 1000,
  },
  {
    key: 'BabyBoom1',
    name: 'Baby Boom 1',
    food: 10,
    aiValue: 1000,
  },
  {
    key: 'BardsTale1',
    name: 'Bards Tale 1',
    pickCity: true,
    culture: 100,
    aiValue: 1000,
  },
  {
    key: 'BardsTale2',
    name: 'Bards Tale 2',
    pickCity: true,
    gold: -25,
    culture: 450,
    buildingClass: 'Theatre',
    aiValue: 1000,
  },
  {
    key: 'BardsTale3',
    name: 'Bards Tale 3',
    culture: 250,
    prereqTech: 'Radio',
    ownCallback: 'applyBardTale3',
    ownCanDo: 'canApplyBardTale3',
    aiValue: 1000,
  },
  {
    key: 'Looters1',
    name: 'Looters 1',
    pickOtherPlayerCity: true,
    minPillage: 1,
    maxPillage: 1,
    aiValue: 1000,
  },
  {
    key: 'Looters2',
    name: 'Looters 2',
    pickOtherPlayerCity: true,
    gold: -40,
    minPillage: 2,
    maxPillage: 4,
    aiValue: 1000,
  },
  {
    key: 'Looters3',
    name: 'Looters 3',
    pickOtherPlayerCity: true,
    espionagePoints: -50,
    minPillage: 3,
    maxPillage: 5,
    additionalEvents: {
      Looters4: 55,
    },
    ownCallback: 'applyLooters3',
    ownCanDo: 'canApplyLooters3',
    aiValue: 1000,
  },
  {
    key: 'Looters4',
    name: 'Looters 4',
    ourAttitudeModifier: -2,
    attitudeModifier: -2,
    aiValue: 1000,
  },
  {
    key: 'BrothersInNeed1',
    name: 'Brothers In Need 1',
    ownCanDo: 'canDoBrothersInNeed1',
    aiValue: 1000,
  },
  {
    key: 'BrothersInNeed2',
    name: 'Brothers In Need 2',
    bonusGift: 'Copper',
    aiValue: 1000,
  },
  {
    key: 'BrothersInNeed3',
    name: 'Brothers In Need 3',
    bonusGift: 'Iron',
    aiValue: 1000,
  },
  {
    key: 'BrothersInNeed4',
    name: 'Brothers In Need 4',
    bonusGift: 'Horse',
    aiValue: 1000,
  },
  {
    key: 'BrothersInNeed5',
    name: 'Brothers In Need 5',
    bonusGift: 'Ivory',
    aiValue: 1000,
  },
  {
    key: 'BrothersInNeed6',
    name: 'Brothers In Need 6',
    bonusGift: 'Oil',
    aiValue: 1000,
  },
  {
    key: 'BrothersInNeed7',
    name: 'Brothers In Need 7',
    bonusGift: 'Uranium',
    aiValue: 1000,
  },
  {
    key: 'Hurricane1',
    name: 'Hurricane 1',
    pickCity: true,
    ownCallback: 'applyHurricane1',
    ownCanDo: 'canApplyHurricane1',
    aiValue: 1000,
  },
  {
    key: 'Hurricane2',
    name: 'Hurricane 2',
    pickCity: true,
    populationChange: -1,
    ownCanDo: 'canApplyHurricane2',
    aiValue: 1000,
  },
  {
    key: 'Cyclone1',
    name: 'Cyclone 1',
    pickCity: true,
    ownCallback: 'applyHurricane1',
    ownCanDo: 'canApplyHurricane1',
    aiValue: 1000,
  },
  {
    key: 'Cyclone2',
    name: 'Cyclone 2',
    pickCity: true,
    populationChange: -1,
    ownCanDo: 'canApplyHurricane2',
    aiValue: 1000,
  },
  {
    key: 'Tsunami1',
    name: 'Tsunami 1',
    pickCity: true,
    ownCallback: 'applyTsunami1',
    ownCanDo: 'canApplyTsunami1',
    aiValue: 1000,
  },
  {
    key: 'Tsunami2',
    name: 'Tsunami 2',
    pickCity: true,
    populationChange: -5,
    ownCallback: 'applyTsunami2',
    ownCanDo: 'canApplyTsunami2',
    aiValue: 1000,
  },
  {
    key: 'Monsoon1',
    name: 'Monsoon 1',
    pickCity: true,
    ownCallback: 'applyHurricane1',
    ownCanDo: 'canApplyHurricane1',
    aiValue: 1000,
  },
  {
    key: 'Monsoon2',
    name: 'Monsoon 2',
    pickCity: true,
    populationChange: -1,
    ownCanDo: 'canApplyHurricane2',
    aiValue: 1000,
  },
  {
    key: 'Blizzard1',
    name: 'Blizzard 1',
    improvementChange: -1,
    routeChange: -1,
    aiValue: 1000,
  },
  {
    key: 'Blizzard2',
    name: 'Blizzard 2',
    gold: -5,
    aiValue: 1000,
  },
  {
    key: 'Volcano1',
    name: 'Volcano 1',
    pickCity: true,
    ownCallback: 'applyVolcano1',
    ownCanDo: 'canApplyVolcano1',
    aiValue: 1000,
  },
  {
    key: 'Dustbowl1',
    name: 'Dustbowl 1',
    pickCity: true,
    gold: -40,
    improvementChange: -1,
    clearEvents: {
      Dustbowl2: 100,
    },
    aiValue: 1000,
  },
  {
    key: 'Dustbowl2',
    name: 'Dustbowl 2',
    pickCity: true,
    improvementChange: -1,
    clearEvents: {
      Dustbowl2: 25,
    },
    aiValue: 1000,
  },
  {
    key: 'Parrots1',
    name: 'Parrots 1',
    plotExtraYields: {
      Commerce: 1,
    },
    aiValue: 1000,
  },
  {
    key: 'Jade1',
    name: 'Jade 1',
    plotExtraYields: {
      Commerce: 2,
    },
    aiValue: 1000,
  },
  {
    key: 'BlackPearls1',
    name: 'Black Pearls 1',
    plotExtraYields: {
      Commerce: 1,
    },
    aiValue: 1000,
  },
  {
    key: 'Saltpeter1',
    name: 'Saltpeter 1',
    plotExtraYields: {
      Commerce: 1,
    },
    ownCallback: 'applySaltpeter',
    ownCanDo: 'canApplySaltpeter',
    aiValue: 1000,
  },
  {
    key: 'ClunkerCoal1',
    name: 'Clunker Coal 1',
    plotExtraYields: {
      Production: -1,
    },
    aiValue: 1000,
  },
  {
    key: 'SourCrude1',
    name: 'Sour Crude 1',
    plotExtraYields: {
      Production: -1,
    },
    aiValue: 1000,
  },
  {
    key: 'Truffles1',
    name: 'Truffles 1',
    plotExtraYields: {
      Food: 1,
      Commerce: 1,
    },
    aiValue: 1000,
  },
  {
    key: 'SeaTurtles1',
    name: 'Sea Turtles 1',
    plotExtraYields: {
      Food: 1,
    },
    aiValue: 1000,
  },
  {
    key: 'Tin1',
    name: 'Tin 1',
    plotExtraYields: {
      Production: 2,
    },
    aiValue: 1000,
  },
  {
    key: 'PrairieDogs1',
    name: 'Prairie Dogs 1',
    plotExtraYields: {
      Commerce: 1,
    },
    aiValue: 1000,
  },
  {
    key: 'IceSculpture1',
    name: 'Ice Sculpture 1',
    pickCity: true,
    culture: 100,
    aiValue: 1000,
  },
  {
    key: 'IceSculpture2',
    name: 'Ice Sculpture 2',
    pickCity: true,
    gold: -120,
    freeSpecialistCounts: {
      GreatArtist: 1,
    },
    aiValue: 1000,
  },
  {
    key: 'Appleseed1',
    name: 'Appleseed 1',
    featureType: 'Forest',
    featureChange: 1,
    plotExtraYields: {
      Food: 1,
    },
    aiValue: 1000,
  },
  {
    key: 'MiningAccident1',
    name: 'Mining Accident 1',
    pickCity: true,
    gold: -20,
    aiValue: 1000,
  },
  {
    key: 'MiningAccident2',
    name: 'Mining Accident 2',
    pickCity: true,
    gold: -5,
    improvementType: 'Mine',
    improvementChange: -1,
    aiValue: 1000,
  },
  {
    key: 'MiningAccident3',
    name: 'Mining Accident 3',
    pickCity: true,
    hurryAnger: 1,
    improvementType: 'Mine',
    improvementChange: -1,
    aiValue: 1000,
  },
  {
    key: 'Breakthrough1',
    name: 'Breakthrough 1',
    techPercent: 10,
    techMinTurnsLeft: 4,
    aiValue: 1000,
  },
  {
    key: 'Setback1',
    name: 'Setback 1',
    techPercent: -8,
    techMinTurnsLeft: 2,
    aiValue: 1000,
  },
  {
    key: 'RunningBulls1',
    name: 'Running Bulls 1',
    pickCity: true,
    culture: 100,
    aiValue: 1000,
  },
  {
    key: 'RunningBulls2',
    name: 'Running Bulls 2',
    pickCity: true,
    gold: -35,
    culture: 300,
    aiValue: 1000,
  },
  {
    key: 'GreatDepression1',
    name: 'Great Depression 1',
    pickCity: true,
    ownCallback: 'applyGreatDepression',
    aiValue: 1000,
  },
  {
    key: 'BermudaTriangle1',
    name: 'Bermuda Triangle 1',
    disbandUnit: true,
    aiValue: 1000,
  },
  {
    key: 'PatronOfKnowledge1',
    name: 'Patron Of Knowledge 1',
    pickCity: true,
    techPercent: 10,
    aiValue: 1000,
  },
  {
    key: 'PatronOfKnowledge2',
    name: 'Patron Of Knowledge 2',
    pickCity: true,
    techCostPercent: 10,
    buildingExtraCommerces: [
      {
        buildingClass: 'Library',
        commerceType: 'Research',
        extraCommerce: 1,
      },
    ],
    aiValue: 1000,
  },
  {
    key: 'MasterSmith1',
    name: 'Master Smith 1',
    pickCity: true,
    buildingExtraYields: [
      {
        buildingClass: 'Forge',
        yieldType: 'Production',
        extraYield: 1,
      },
    ],
    aiValue: 1000,
  },
  {
    key: 'RuralFarmers1',
    name: 'Rural Farmers 1',
    pickCity: true,
    buildingExtraYields: [
      {
        buildingClass: 'Grocer',
        yieldType: 'Food',
        extraYield: 1,
      },
    ],
    aiValue: 1000,
  },
  {
    key: 'MoneyChangers1',
    name: 'Money Changers 1',
    pickCity: true,
    buildingExtraCommerces: [
      {
        buildingClass: 'Market',
        commerceType: 'Gold',
        extraCommerce: 1,
      },
    ],
    aiValue: 1000,
  },
  {
    key: 'Bowyer1',
    name: 'Bowyer 1',
    unitCombatPromotions: {
      Archer: 'CombatI',
    },
    aiValue: 1000,
  },
  {
    key: 'Horseshoe1',
    name: 'Horseshoe 1',
    unitCombatPromotions: {
      Mounted: 'FlankingI',
    },
    aiValue: 1000,
  },
  {
    key: 'Champion1',
    name: 'Champion 1',
    ownCallback: 'applyChampion',
    aiValue: 1000,
  },
  {
    key: 'MotorOil1',
    name: 'Motor Oil 1',
    gold: 50,
    aiValue: 1000,
  },
  {
    key: 'MotorOil2',
    name: 'Motor Oil 2',
    gold: -50,
    freeUnitSupport: 15,
    aiValue: 1000,
  },
  {
    key: 'FederalReserve1',
    name: 'Federal Reserve 1',
    inflationMod: -10,
    aiValue: 1000,
  },
  {
    key: 'FederalReserve2',
    name: 'Federal Reserve 2',
    gold: -200,
    inflationMod: -25,
    aiValue: 1000,
  },
  {
    key: 'ElectricCompany1',
    name: 'Electric Company 1',
    happy: 1,
    aiValue: 1000,
  },
  {
    key: 'Hindenberg1',
    name: 'Hindenberg 1',
    aiValue: 1000,
  },
  {
    key: 'Hindenberg2',
    name: 'Hindenberg 2',
    gold: -45,
    buildingExtraHappies: {
      Airport: 1,
    },
    aiValue: 1000,
  },
  {
    key: 'CometFragment1',
    name: 'Comet Fragment 1',
    spaceProductionMod: 5,
    buildingExtraCommerces: [
      {
        buildingClass: 'Laboratory',
        commerceType: 'Research',
        extraCommerce: 2,
      },
    ],
    featureType: 'Forest',
    featureChange: -1,
    aiValue: 1000,
  },
  {
    key: 'Subway1',
    name: 'Subway 1',
    pickCity: true,
    buildingExtraYields: [
      {
        buildingClass: 'PublicTransportation',
        yieldType: 'Commerce',
        extraYield: 5,
      },
    ],
    aiValue: 1000,
  },
  {
    key: 'GoldRush1',
    name: 'Gold Rush 1',
    pickCity: true,
    populationChange: 1,
    aiValue: 1000,
  },
  {
    key: 'GoldRush2',
    name: 'Gold Rush 2',
    pickCity: true,
    gold: -20,
    populationChange: 3,
    aiValue: 1000,
  },
  {
    key: 'Influenza1',
    name: 'Influenza 1',
    pickCity: true,
    gold: -100,
    populationChange: -3,
    aiValue: 1000,
  },
  {
    key: 'Influenza2',
    name: 'Influenza 2',
    pickCity: true,
    populationChange: -4,
    ownCallback: 'applyInfluenza2',
    aiValue: 1000,
  },
  {
    key: 'SoloFlight1',
    name: 'Solo Flight 1',
    ownCallback: 'applySoloFlight',
    aiValue: 1000,
  },
  {
    key: 'Antelope1',
    name: 'Antelope 1',
    bonusType: 'Deer',
    bonusChange: 1,
    aiValue: 1000,
  },
  {
    key: 'Antelope2',
    name: 'Antelope 2',
    gold: -10,
    bonusType: 'Deer',
    bonusChange: 1,
    routeType: 'Road',
    routeChange: 1,
    ownCallback: 'doAntelope2',
    aiValue: 1000,
  },
  {
    key: 'Whaleofathing1',
    name: 'Whaleofathing 1',
    bonusType: 'Whale',
    bonusChange: 1,
    aiValue: 1000,
  },
  {
    key: 'Hiyosilver1',
    name: 'Hiyosilver 1',
    bonusType: 'Silver',
    bonusChange: 1,
    aiValue: 1000,
  },
  {
    key: 'Hiyosilver2',
    name: 'Hiyosilver 2',
    gold: -20,
    improvementType: 'Mine',
    improvementChange: 1,
    bonusType: 'Silver',
    bonusChange: 1,
    routeType: 'Road',
    routeChange: 1,
    aiValue: 1000,
  },
  {
    key: 'Winingmonks1',
    name: 'Winingmonks 1',
    bonusType: 'Wine',
    bonusChange: 1,
    aiValue: 1000,
  },
  {
    key: 'Winingmonks2',
    name: 'Winingmonks 2',
    gold: -20,
    improvementChange: 1,
    bonusType: 'Wine',
    bonusChange: 1,
    routeType: 'Road',
    routeChange: 1,
    ownCallback: 'doWiningMonks2',
    aiValue: 1000,
  },
  {
    key: 'Independentfilms1',
    name: 'Independentfilms 1',
    ownCallback: 'doIndependentFilms',
    aiValue: 1000,
  },
  {
    key: 'Ancientolympics1',
    name: 'Ancientolympics 1',
    aiValue: 1000,
  },
  {
    key: 'Ancientolympics2',
    name: 'Ancientolympics 2',
    quest: true,
    gold: -20,
    ownCallback: 'doAncientOlympics2',
    aiValue: 1000,
  },
  {
    key: 'Modernolympics1',
    name: 'Modernolympics 1',
    ownCallback: 'applyModernOlympics',
    aiValue: 1000,
  },
  {
    key: 'Interstate1',
    name: 'Interstate 1',
    ownCallback: 'applyInterstate',
    aiValue: 1000,
  },
  {
    key: 'Earthday1',
    name: 'Earthday 1',
    happyTurns: 10,
    aiValue: 1000,
  },
  {
    key: 'Earthday2',
    name: 'Earthday 2',
    gold: -60,
    happy: 1,
    ownCallback: 'applyEarthDay2',
    ownCanDo: 'canApplyEarthDay2',
    aiValue: 1000,
  },
  {
    key: 'Freedomconcert1',
    name: 'Freedomconcert 1',
    pickCity: true,
    happy: 1,
    populationChange: 1,
    aiValue: 1000,
  },
  {
    key: 'Freedomconcert2',
    name: 'Freedomconcert 2',
    pickCity: true,
    ownCallback: 'applyFreedomConcert2',
    ownCanDo: 'canApplyFreedomConcert2',
    aiValue: 1000,
  },
  {
    key: 'AxeHaft1',
    name: 'Axe Haft 1',
    unitClassPromotions: {
      Axeman: 'Shock',
    },
    aiValue: 1000,
  },
  {
    key: 'TowerShield1',
    name: 'Tower Shield 1',
    unitCombatPromotions: {
      Melee: 'Cover',
    },
    ownCallback: 'applyTowerShield',
    aiValue: 1000,
  },
  {
    key: 'SmokelessPowder1',
    name: 'Smokeless Powder 1',
    unitClassPromotions: {
      Musketman: 'Pinch',
    },
    ownCallback: 'applySmokelessPowder',
    aiValue: 1000,
  },
  {
    key: 'StrongerFittings1',
    name: 'Stronger Fittings 1',
    unitClassPromotions: {
      Crossbowman: 'CombatI',
    },
    ownCallback: 'applyStrongerFittings',
    aiValue: 1000,
  },
  {
    key: 'FiringPins1',
    name: 'Firing Pins 1',
    unitClassPromotions: {
      Grenadier: 'Pinch',
    },
    ownCallback: 'applyFiringPins',
    aiValue: 1000,
  },
  {
    key: 'RifledCannon1',
    name: 'Rifled Cannon 1',
    unitClassPromotions: {
      Cannon: 'CombatI',
    },
    ownCallback: 'applyRifledCannon',
    aiValue: 1000,
  },
  {
    key: 'MetalDecks1',
    name: 'Metal Decks 1',
    unitClassPromotions: {
      Carrier: 'DrillIII',
    },
    ownCallback: 'applyMetalDecks',
    aiValue: 1000,
  },
  {
    key: 'LongRangeFighters1',
    name: 'Long Range Fighters 1',
    unitClassPromotions: {
      Fighter: 'RangeI',
    },
    ownCallback: 'applyLongRangeFighters',
    aiValue: 1000,
  },
  {
    key: 'Halberd1',
    name: 'Halberd 1',
    unitClassPromotions: {
      Pikeman: 'Shock',
    },
    ownCallback: 'applyHalberd',
    aiValue: 1000,
  },
  {
    key: 'ReinforcedHull1',
    name: 'Reinforced Hull 1',
    unitClassPromotions: {
      Trireme: 'CombatI',
    },
    ownCallback: 'applyReinforcedHull',
    aiValue: 1000,
  },
  {
    key: 'CigaretteSmoker1',
    name: 'Cigarette Smoker 1',
    pickCity: true,
    gold: -30,
    aiValue: 1000,
  },
  {
    key: 'CigaretteSmoker2',
    name: 'Cigarette Smoker 2',
    pickCity: true,
    gold: -10,
    buildingClass: 'Theatre',
    buildingChange: -1,
    aiValue: 1000,
  },
  {
    key: 'CigaretteSmoker3',
    name: 'Cigarette Smoker 3',
    pickCity: true,
    buildingClass: 'Theatre',
    buildingChange: -1,
    hurryAnger: 1,
    aiValue: 1000,
  },
  {
    key: 'HeroicGesture1',
    name: 'Heroic Gesture 1',
    aiValue: 1000,
  },
  {
    key: 'HeroicGesture2',
    name: 'Heroic Gesture 2',
    isNews: true,
    ownCallback: 'doHeroicGesture2',
    aiValue: 1000,
  },
  {
    key: 'GreatMediator1',
    name: 'Great Mediator 1',
    aiValue: 1000,
  },
  {
    key: 'GreatMediator2',
    name: 'Great Mediator 2',
    isNews: true,
    ownCallback: 'doGreatMediator2',
    aiValue: 1000,
  },
  {
    key: 'FortyThieves1',
    name: 'Forty Thieves 1',
    pickCity: true,
    plotExtraYields: {
      Commerce: 2,
    },
    aiValue: 1000,
  },
  {
    key: 'AncientTexts1',
    name: 'Ancient Texts 1',
    techPercent: 15,
    aiValue: 1000,
  },
  {
    key: 'AncientTexts2',
    name: 'Ancient Texts 2',
    gold: -200,
    ownCallback: 'doAncientTexts2',
    aiValue: 1000,
  },
  {
    key: 'WatersOfLife1',
    name: 'Waters Of Life 1',
    plotExtraYields: {
      Commerce: 1,
    },
    aiValue: 1000,
  },
  {
    key: 'ImpactCrater1',
    name: 'Impact Crater 1',
    isNews: true,
    aiValue: 1000,
  },
  {
    key: 'ImpactCrater2',
    name: 'Impact Crater 2',
    isNews: true,
    gold: -500,
    bonusType: 'Uranium',
    bonusChange: 1,
    routeType: 'Road',
    routeChange: 1,
    ownCallback: 'doImpactCrater2',
    aiValue: 1000,
  },
  {
    key: 'TheHuns1',
    name: 'The Huns 1',
    ownCallback: 'applyTheHuns1',
    aiValue: 1000,
  },
  {
    key: 'TheVandals1',
    name: 'The Vandals 1',
    ownCallback: 'applyTheVandals1',
    aiValue: 1000,
  },
  {
    key: 'TheGoths1',
    name: 'The Goths 1',
    ownCallback: 'applyTheGoths1',
    aiValue: 1000,
  },
  {
    key: 'ThePhilistines1',
    name: 'The Philistines 1',
    ownCallback: 'applyThePhilistines1',
    aiValue: 1000,
  },
  {
    key: 'TheVedicAryans1',
    name: 'The Vedic Aryans 1',
    ownCallback: 'applyTheVedicAryans1',
    aiValue: 1000,
  },
  {
    key: 'HolyRitual1',
    name: 'Holy Ritual 1',
    gold: 20,
    randomGold: 40,
    aiValue: 1000,
  },
  {
    key: 'SecurityTax1',
    name: 'Security Tax 1',
    gold: 20,
    randomGold: 60,
    aiValue: 1000,
  },
  {
    key: 'Literacy1',
    name: 'Literacy 1',
    pickCity: true,
    freeSpecialistCounts: {
      GreatScientist: 1,
    },
    aiValue: 1000,
  },
  {
    key: 'FarmPlows1',
    name: 'Farm Plows 1',
    gold: 30,
    randomGold: 30,
    aiValue: 1000,
  },
  {
    key: 'StainedGlass1',
    name: 'Stained Glass 1',
    gold: 40,
    randomGold: 30,
    aiValue: 1000,
  },
  {
    key: 'MarbleStatues1',
    name: 'Marble Statues 1',
    gold: 50,
    randomGold: 20,
    aiValue: 1000,
  },
  {
    key: 'CrabCakes1',
    name: 'Crab Cakes 1',
    gold: 30,
    randomGold: 40,
    aiValue: 1000,
  },
  {
    key: 'Boilers1',
    name: 'Boilers 1',
    gold: 90,
    randomGold: 50,
    aiValue: 1000,
  },
  {
    key: 'PersonalComputers1',
    name: 'Personal Computers 1',
    gold: 140,
    randomGold: 90,
    aiValue: 1000,
  },
  {
    key: 'FuelAdditives1',
    name: 'Fuel Additives 1',
    gold: 110,
    randomGold: 70,
    aiValue: 1000,
  },
  {
    key: 'HamburgerJoint1',
    name: 'Hamburger Joint 1',
    gold: 240,
    randomGold: 90,
    aiValue: 1000,
  },
  {
    key: 'Tea1',
    name: 'Tea 1',
    gold: 50,
    randomGold: 50,
    ourAttitudeModifier: 1,
    attitudeModifier: 1,
    aiValue: 1000,
  },
  {
    key: 'Fashion1',
    name: 'Fashion 1',
    gold: 180,
    randomGold: 80,
    aiValue: 1000,
  },
  {
    key: 'Thoroughbred1',
    name: 'Thoroughbred 1',
    gold: 30,
    randomGold: 40,
    aiValue: 1000,
  },
  {
    key: 'GirlsBestFriend1',
    name: 'Girls Best Friend 1',
    gold: 120,
    randomGold: 60,
    aiValue: 1000,
  },
  {
    key: 'BananaSplit1',
    name: 'Banana Split 1',
    gold: 160,
    randomGold: 80,
    aiValue: 1000,
  },
  {
    key: 'HorseWhispering1',
    name: 'Horse Whispering 1',
    quest: true,
    aiValue: 1000,
  },
  {
    key: 'HorseWhisperingDone1',
    name: 'Horse Whispering Done 1',
    global: true,
    clearEvents: {
      HorseWhispering1: 100,
    },
    ownCallback: 'applyHorseWhisperingDone1',
    aiValue: 1000,
  },
  {
    key: 'HorseWhisperingDone2',
    name: 'Horse Whispering Done 2',
    global: true,
    unitCombatPromotions: {
      Mounted: 'Sentry',
    },
    clearEvents: {
      HorseWhispering1: 100,
    },
    aiValue: 1000,
  },
  {
    key: 'HorseWhisperingDone3',
    name: 'Horse Whispering Done 3',
    global: true,
    buildingExtraYields: [
      {
        buildingClass: 'Stable',
        yieldType: 'Food',
        extraYield: 1,
      },
    ],
    clearEvents: {
      HorseWhispering1: 100,
    },
    aiValue: 1000,
  },
  {
    key: 'Harbormaster1',
    name: 'Harbormaster 1',
    quest: true,
    aiValue: 1000,
  },
  {
    key: 'HarbormasterDone1',
    name: 'Harbormaster Done 1',
    global: true,
    unitCombatPromotions: {
      Naval: 'CombatI',
    },
    clearEvents: {
      Harbormaster1: 100,
    },
    aiValue: 1000,
  },
  {
    key: 'HarbormasterDone2',
    name: 'Harbormaster Done 2',
    global: true,
    buildingExtraCommerces: [
      {
        buildingClass: 'Harbor',
        commerceType: 'Gold',
        extraCommerce: 1,
      },
    ],
    clearEvents: {
      Harbormaster1: 100,
    },
    aiValue: 1000,
  },
  {
    key: 'HarbormasterDone3',
    name: 'Harbormaster Done 3',
    global: true,
    unitCombatPromotions: {
      Naval: 'NavigationI',
    },
    clearEvents: {
      Harbormaster1: 100,
    },
    aiValue: 1000,
  },
  {
    key: 'ClassicLiterature1',
    name: 'Classic Literature 1',
    quest: true,
    aiValue: 1000,
  },
  {
    key: 'ClassicLiteratureDone1',
    name: 'Classic Literature Done 1',
    global: true,
    pickCity: true,
    buildingExtraCommerces: [
      {
        buildingClass: 'Library',
        commerceType: 'Research',
        extraCommerce: 2,
      },
    ],
    clearEvents: {
      ClassicLiterature1: 100,
    },
    aiValue: 1000,
  },
  {
    key: 'ClassicLiteratureDone2',
    name: 'Classic Literature Done 2',
    global: true,
    clearEvents: {
      ClassicLiterature1: 100,
    },
    ownCallback: 'applyClassicLiteratureDone2',
    ownCanDo: 'canApplyClassicLiteratureDone2',
    aiValue: 1000,
  },
  {
    key: 'ClassicLiteratureDone3',
    name: 'Classic Literature Done 3',
    global: true,
    clearEvents: {
      ClassicLiterature1: 100,
    },
    ownCallback: 'applyClassicLiteratureDone3',
    ownCanDo: 'canApplyClassicLiteratureDone3',
    aiValue: 1000,
  },
  {
    key: 'MasterBlacksmith1',
    name: 'Master Blacksmith 1',
    quest: true,
    ownExpire: 'expireMasterBlacksmith1',
    aiValue: 1000,
  },
  {
    key: 'MasterBlacksmithDone1',
    name: 'Master Blacksmith Done 1',
    global: true,
    pickCity: true,
    clearEvents: {
      MasterBlacksmith1: 100,
    },
    ownCallback: 'applyMasterBlacksmithDone1',
    ownCanDo: 'canApplyMasterBlacksmithDone1',
    aiValue: 1000,
  },
  {
    key: 'MasterBlacksmithDone2',
    name: 'Master Blacksmith Done 2',
    global: true,
    unitClassPromotions: {
      Swordsman: 'Shock',
    },
    clearEvents: {
      MasterBlacksmith1: 100,
    },
    aiValue: 1000,
  },
  {
    key: 'MasterBlacksmithDone3',
    name: 'Master Blacksmith Done 3',
    global: true,
    pickCity: true,
    freeSpecialistCounts: {
      Engineer: 1,
    },
    clearEvents: {
      MasterBlacksmith1: 100,
    },
    ownCanDo: 'canApplyMasterBlacksmithDone3',
    aiValue: 1000,
  },
  {
    key: 'BestDefense1',
    name: 'Best Defense 1',
    quest: true,
    aiValue: 1000,
  },
  {
    key: 'BestDefenseDone1',
    name: 'Best Defense Done 1',
    global: true,
    unitCombatPromotions: {
      Melee: 'CityGarrisonI',
    },
    clearEvents: {
      BestDefense1: 100,
    },
    aiValue: 1000,
  },
  {
    key: 'BestDefenseDone2',
    name: 'Best Defense Done 2',
    global: true,
    clearEvents: {
      BestDefense1: 100,
    },
    ownCallback: 'applyBestDefenseDone2',
    aiValue: 1000,
  },
  {
    key: 'BestDefenseDone3',
    name: 'Best Defense Done 3',
    global: true,
    buildingExtraCommerces: [
      {
        buildingClass: 'TheGreatWall',
        commerceType: 'Espionage',
        extraCommerce: 25,
      },
    ],
    clearEvents: {
      BestDefense1: 100,
    },
    ownCanDo: 'canApplyBestDefenseDone3',
    aiValue: 1000,
  },
  {
    key: 'SportsLeague1',
    name: 'Sports League 1',
    quest: true,
    aiValue: 1000,
  },
  {
    key: 'SportsLeagueDone1',
    name: 'Sports League Done 1',
    global: true,
    buildingExtraHappies: {
      Colosseum: 1,
    },
    clearEvents: {
      SportsLeague1: 100,
    },
    aiValue: 1000,
  },
  {
    key: 'SportsLeagueDone2',
    name: 'Sports League Done 2',
    global: true,
    buildingExtraCommerces: [
      {
        buildingClass: 'Colosseum',
        commerceType: 'Culture',
        extraCommerce: 4,
      },
    ],
    clearEvents: {
      SportsLeague1: 100,
    },
    aiValue: 1000,
  },
  {
    key: 'SportsLeagueDone3',
    name: 'Sports League Done 3',
    global: true,
    goldenAge: true,
    clearEvents: {
      SportsLeague1: 100,
    },
    ownCanDo: 'canApplySportsLeagueDone3',
    aiValue: 1000,
  },
  {
    key: 'Crusade1',
    name: 'Crusade 1',
    quest: true,
    ownExpire: 'expireCrusade1',
    aiValue: 1000,
  },
  {
    key: 'CrusadeDone1',
    name: 'Crusade Done 1',
    global: true,
    clearEvents: {
      Crusade1: 100,
    },
    ownCallback: 'applyCrusadeDone1',
    ownCanDo: 'canApplyCrusadeDone1',
    aiValue: 1000,
  },
  {
    key: 'CrusadeDone2',
    name: 'Crusade Done 2',
    global: true,
    clearEvents: {
      Crusade1: 100,
    },
    ownCallback: 'applyCrusadeDone2',
    ownCanDo: 'canApplyCrusadeDone2',
    aiValue: 1000,
  },
  {
    key: 'CrusadeDone3',
    name: 'Crusade Done 3',
    global: true,
    clearEvents: {
      Crusade1: 100,
    },
    ownCallback: 'applyCrusadeDone3',
    ownCanDo: 'canApplyCrusadeDone3',
    aiValue: 1000,
  },
  {
    key: 'Miracle1',
    name: 'Miracle 1',
    pickCity: true,
    buildingExtraCommerces: [
      {
        buildingClass: 'Walls',
        commerceType: 'Gold',
        extraCommerce: 1,
      },
    ],
    aiValue: 1000,
  },
  {
    key: 'Miracle2',
    name: 'Miracle 2',
    pickCity: true,
    gold: -30,
    convertOwnCities: 2,
    aiValue: 1000,
  },
  {
    key: 'EsteemedPlaywright1',
    name: 'Esteemed Playwright 1',
    pickCity: true,
    buildingExtraCommerces: [
      {
        buildingClass: 'Theatre',
        commerceType: 'Gold',
        extraCommerce: 1,
      },
    ],
    aiValue: 1000,
  },
  {
    key: 'EsteemedPlaywright2',
    name: 'Esteemed Playwright 2',
    pickCity: true,
    gold: -10,
    buildingExtraCommerces: [
      {
        buildingClass: 'Theatre',
        commerceType: 'Culture',
        extraCommerce: 3,
      },
    ],
    aiValue: 1000,
  },
  {
    key: 'FavoriteSon1',
    name: 'Favorite Son 1',
    pickCity: true,
    gold: 20,
    aiValue: 1000,
  },
  {
    key: 'FavoriteSon2',
    name: 'Favorite Son 2',
    pickCity: true,
    gold: -10,
    buildingExtraCommerces: [
      {
        buildingClass: 'Colosseum',
        commerceType: 'Culture',
        extraCommerce: 2,
      },
    ],
    aiValue: 1000,
  },
  {
    key: 'SecretKnowledge1',
    name: 'Secret Knowledge 1',
    pickCity: true,
    techFlavors: {
      Religion: 1,
    },
    techPercent: 15,
    aiValue: 1000,
  },
  {
    key: 'SecretKnowledge2',
    name: 'Secret Knowledge 2',
    pickCity: true,
    gold: -10,
    ownCallback: 'applySecretKnowledge2',
    aiValue: 1000,
  },
  {
    key: 'HighWarlord1',
    name: 'High Warlord 1',
    pickCity: true,
    gold: 100,
    aiValue: 1000,
  },
  {
    key: 'HighWarlord2',
    name: 'High Warlord 2',
    pickCity: true,
    unitClass: 'Pikeman',
    numFreeUnits: 2,
    aiValue: 1000,
  },
  {
    key: 'HighWarlord3',
    name: 'High Warlord 3',
    pickCity: true,
    gold: -250,
    freeSpecialistCounts: {
      GreatMilitaryInstructor: 1,
    },
    aiValue: 1000,
  },
  {
    key: 'SpoiledGrain1',
    name: 'Spoiled Grain 1',
    pickCity: true,
    foodPercent: -100,
    aiValue: 1000,
  },
  {
    key: 'SpoiledGrain2',
    name: 'Spoiled Grain 2',
    pickCity: true,
    gold: -20,
    aiValue: 1000,
  },
  {
    key: 'AngelOfMercy1',
    name: 'Angel Of Mercy 1',
    pickCity: true,
    buildingExtraCommerces: [
      {
        buildingClass: 'Hospital',
        commerceType: 'Gold',
        extraCommerce: 2,
      },
    ],
    aiValue: 1000,
  },
  {
    key: 'AngelOfMercy2',
    name: 'Angel Of Mercy 2',
    pickCity: true,
    gold: -100,
    buildingExtraHappies: {
      Hospital: 1,
    },
    buildingExtraHealths: {
      Hospital: 1,
    },
    aiValue: 1000,
  },
  {
    key: 'ChillyFlight1',
    name: 'Chilly Flight 1',
    pickCity: true,
    buildingExtraCommerces: [
      {
        buildingClass: 'Airport',
        commerceType: 'Gold',
        extraCommerce: 2,
      },
    ],
    aiValue: 1000,
  },
  {
    key: 'IndustrialFire1',
    name: 'Industrial Fire 1',
    pickCity: true,
    buildingClass: 'Factory',
    buildingChange: -1,
    aiValue: 1000,
  },
  {
    key: 'IndustrialFire2',
    name: 'Industrial Fire 2',
    pickCity: true,
    gold: -100,
    aiValue: 1000,
  },
  {
    key: 'Laboratory1',
    name: 'Laboratory 1',
    pickCity: true,
    techPercent: 15,
    aiValue: 1000,
  },
  {
    key: 'ExperiencedCaptain1',
    name: 'Experienced Captain 1',
    pickCity: true,
    buildingExtraCommerces: [
      {
        buildingClass: 'Drydock',
        commerceType: 'Gold',
        extraCommerce: 2,
      },
    ],
    aiValue: 1000,
  },
  {
    key: 'ExperiencedCaptain2',
    name: 'Experienced Captain 2',
    pickCity: true,
    gold: -250,
    buildingClass: 'MilitaryAcademy',
    buildingChange: 1,
    aiValue: 1000,
  },
  {
    key: 'Heresy1',
    name: 'Heresy 1',
    pickCity: true,
    hurryAnger: 1,
    convertOwnCities: 2,
    aiValue: 1000,
  },
  {
    key: 'Heresy2',
    name: 'Heresy 2',
    gold: -40,
    techFlavors: {
      Religion: 1,
    },
    techPercent: 15,
    ownCallback: 'applyHeresy2',
    aiValue: 1000,
  },
  {
    key: 'Heresy3',
    name: 'Heresy 3',
    aiValue: 1000,
  },
  {
    key: 'Partisans1',
    name: 'Partisans 1',
    ownCallback: 'applyPartisans1',
    ownCanDo: 'canApplyPartisans1',
    aiValue: 1000,
  },
  {
    key: 'Partisans2',
    name: 'Partisans 2',
    ownCallback: 'applyPartisans2',
    ownCanDo: 'canApplyPartisans2',
    aiValue: 1000,
  },
  {
    key: 'NewDynasty1',
    name: 'New Dynasty 1',
    pickCity: true,
    freeSpecialistCounts: {
      GreatMilitaryInstructor: 1,
    },
    aiValue: 1000,
  },
  {
    key: 'NewDynasty2',
    name: 'New Dynasty 2',
    pickCity: true,
    freeSpecialistCounts: {
      GreatMerchant: 1,
    },
    aiValue: 1000,
  },
  {
    key: 'NewDynasty3',
    name: 'New Dynasty 3',
    pickCity: true,
    freeSpecialistCounts: {
      GreatProphet: 1,
    },
    aiValue: 1000,
  },
  {
    key: 'CrisisInTheSenate1',
    name: 'Crisis In The Senate 1',
    buildingExtraCommerces: [
      {
        buildingClass: 'Barracks',
        commerceType: 'Espionage',
        extraCommerce: 2,
      },
    ],
    aiValue: 1000,
  },
  {
    key: 'CrisisInTheSenate2',
    name: 'Crisis In The Senate 2',
    gold: 400,
    randomGold: 200,
    aiValue: 1000,
  },
  {
    key: 'CrisisInTheSenate3',
    name: 'Crisis In The Senate 3',
    happy: 1,
    aiValue: 1000,
  },
  {
    key: 'TooCloseToCall1',
    name: 'Too Close To Call 1',
    buildingExtraCommerces: [
      {
        buildingClass: 'Courthouse',
        commerceType: 'Gold',
        extraCommerce: 1,
      },
    ],
    aiValue: 1000,
  },
  {
    key: 'TooCloseToCall2',
    name: 'Too Close To Call 2',
    buildingExtraCommerces: [
      {
        buildingClass: 'Courthouse',
        commerceType: 'Culture',
        extraCommerce: 3,
      },
    ],
    aiValue: 1000,
  },
  {
    key: 'Charismatic1',
    name: 'Charismatic 1',
    unitCombatPromotions: {
      Gun: 'March',
    },
    aiValue: 1000,
  },
  {
    key: 'Charismatic2',
    name: 'Charismatic 2',
    happy: 2,
    aiValue: 1000,
  },
  {
    key: 'FriendlyLocals1',
    name: 'Friendly Locals 1',
    unitExperience: 1,
    aiValue: 1000,
  },
  {
    key: 'Greed1',
    name: 'Greed 1',
    quest: true,
    ownExpire: 'expireGreed1',
    aiValue: 1000,
  },
  {
    key: 'GreedDone1',
    name: 'Greed Done 1',
    global: true,
    clearEvents: {
      Greed1: 100,
    },
    ownCallback: 'applyGreedDone1',
    aiValue: 1000,
  },
  {
    key: 'WarChariots1',
    name: 'War Chariots 1',
    quest: true,
    aiValue: 1000,
  },
  {
    key: 'WarChariotsDone1',
    name: 'War Chariots Done 1',
    global: true,
    unitClassPromotions: {
      Chariot: 'CombatI',
    },
    clearEvents: {
      WarChariots1: 100,
    },
    aiValue: 1000,
  },
  {
    key: 'WarChariotsDone2',
    name: 'War Chariots Done 2',
    global: true,
    convertOwnCities: 5,
    clearEvents: {
      WarChariots1: 100,
    },
    aiValue: 1000,
  },
  {
    key: 'EliteSwords1',
    name: 'Elite Swords 1',
    quest: true,
    aiValue: 1000,
  },
  {
    key: 'EliteSwordsDone1',
    name: 'Elite Swords Done 1',
    global: true,
    unitClassPromotions: {
      Swordsman: 'CityRaiderI',
    },
    clearEvents: {
      EliteSwords1: 100,
    },
    aiValue: 1000,
  },
  {
    key: 'EliteSwordsDone2',
    name: 'Elite Swords Done 2',
    global: true,
    unitCombatPromotions: {
      Melee: 'DrillI',
    },
    clearEvents: {
      EliteSwords1: 100,
    },
    ownCanDo: 'canApplyEliteSwordsDone2',
    aiValue: 1000,
  },
  {
    key: 'Warships1',
    name: 'Warships 1',
    quest: true,
    aiValue: 1000,
  },
  {
    key: 'WarshipsDone1',
    name: 'Warships Done 1',
    global: true,
    unitClassPromotions: {
      Trireme: 'CombatI',
    },
    clearEvents: {
      Warships1: 100,
    },
    ownCanDo: 'canApplyWarshipsDone2',
    aiValue: 1000,
  },
  {
    key: 'WarshipsDone2',
    name: 'Warships Done 2',
    global: true,
    buildingExtraYields: [
      {
        buildingClass: 'Harbor',
        yieldType: 'Commerce',
        extraYield: 2,
      },
    ],
    clearEvents: {
      Warships1: 100,
    },
    aiValue: 1000,
  },
  {
    key: 'GunsButter1',
    name: 'Guns Butter 1',
    quest: true,
    aiValue: 1000,
  },
  {
    key: 'GunsButterDone1',
    name: 'Guns Butter Done 1',
    global: true,
    unitClassPromotions: {
      Musketman: 'Pinch',
    },
    clearEvents: {
      GunsButter1: 100,
    },
    aiValue: 1000,
  },
  {
    key: 'GunsButterDone2',
    name: 'Guns Butter Done 2',
    global: true,
    gold: 400,
    hurryAnger: 1,
    clearEvents: {
      GunsButter1: 100,
    },
    ownCanDo: 'canApplyGunsButterDone2',
    aiValue: 1000,
  },
  {
    key: 'GunsButterDone3',
    name: 'Guns Butter Done 3',
    global: true,
    goldenAge: true,
    clearEvents: {
      GunsButter1: 100,
    },
    ownCanDo: 'canApplyGunsButterDone3',
    aiValue: 1000,
  },
  {
    key: 'NobleKnights1',
    name: 'Noble Knights 1',
    quest: true,
    aiValue: 1000,
  },
  {
    key: 'NobleKnightsDone1',
    name: 'Noble Knights Done 1',
    global: true,
    unitClassPromotions: {
      Knight: 'FlankingI',
    },
    clearEvents: {
      NobleKnights1: 100,
    },
    aiValue: 1000,
  },
  {
    key: 'NobleKnightsDone2',
    name: 'Noble Knights Done 2',
    global: true,
    convertOwnCities: 5,
    clearEvents: {
      NobleKnights1: 100,
    },
    ownCanDo: 'canApplyNobleKnightsDone2',
    aiValue: 1000,
  },
  {
    key: 'NobleKnightsDone3',
    name: 'Noble Knights Done 3',
    global: true,
    pickCity: true,
    freeSpecialistCounts: {
      GreatProphet: 1,
    },
    clearEvents: {
      NobleKnights1: 100,
    },
    aiValue: 1000,
  },
  {
    key: 'Overwhelm1',
    name: 'Overwhelm 1',
    quest: true,
    aiValue: 1000,
  },
  {
    key: 'OverwhelmDone1',
    name: 'Overwhelm Done 1',
    global: true,
    unitClassPromotions: {
      Destroyer: 'CombatI',
      Battleship: 'CombatI',
      Carrier: 'CombatI',
      Fighter: 'CombatI',
      JetFighter: 'CombatI',
    },
    clearEvents: {
      Overwhelm1: 100,
    },
    ownCallback: 'applyOverwhelmDone1',
    ownCanDo: 'canApplyOverwhelmDone1',
    aiValue: 1000,
  },
  {
    key: 'OverwhelmDone2',
    name: 'Overwhelm Done 2',
    global: true,
    buildingExtraYields: [
      {
        buildingClass: 'Harbor',
        yieldType: 'Commerce',
        extraYield: 5,
      },
    ],
    clearEvents: {
      Overwhelm1: 100,
    },
    aiValue: 1000,
  },
  {
    key: 'OverwhelmDone3',
    name: 'Overwhelm Done 3',
    global: true,
    clearEvents: {
      Overwhelm1: 100,
    },
    ownCallback: 'applyOverwhelmDone3',
    ownCanDo: 'canApplyOverwhelmDone3',
    aiValue: 1000,
  },
  {
    key: 'CorporateExpansion1',
    name: 'Corporate Expansion 1',
    quest: true,
    ownExpire: 'expireCorporateExpansion1',
    aiValue: 1000,
  },
  {
    key: 'CorporateExpansionDone1',
    name: 'Corporate Expansion Done 1',
    global: true,
    clearEvents: {
      CorporateExpansion1: 100,
    },
    ownCallback: 'applyCorporateExpansionDone1',
    aiValue: 1000,
  },
  {
    key: 'HostileTakeover1',
    name: 'Hostile Takeover 1',
    quest: true,
    ownExpire: 'expireHostileTakeover1',
    aiValue: 1000,
  },
  {
    key: 'HostileTakeoverDone1',
    name: 'Hostile Takeover Done 1',
    global: true,
    clearEvents: {
      HostileTakeover1: 100,
    },
    ownCallback: 'applyHostileTakeoverDone1',
    aiValue: 1000,
  },
  {
    key: 'CivGame1',
    name: 'Civ Game 1',
    happy: 1,
    aiValue: 1000,
  },
  {
    key: 'CivGame2',
    name: 'Civ Game 2',
    buildingExtraCommerces: [
      {
        buildingClass: 'University',
        commerceType: 'Research',
        extraCommerce: 3,
      },
    ],
    aiValue: 1000,
  },
  {
    key: 'CivGame3',
    name: 'Civ Game 3',
    gold: 320,
    randomGold: 80,
    aiValue: 1000,
  },
  {
    key: 'SlaveRevoltWarning',
    name: 'Slave Revolt Warning',
    pickCity: true,
    aiValue: 1000,
  },
  {
    key: 'Immigrants1',
    name: 'Immigrants 1',
    pickCity: true,
    populationChange: 1,
    aiValue: 1000,
  },
  {
    key: 'HealingPlant1',
    name: 'Healing Plant 1',
    happyTurns: 10,
    aiValue: 1000,
  },
  {
    key: 'HealingPlant2',
    name: 'Healing Plant 2',
    hurryAnger: 1,
    additionalEvents: {
      HealingPlant4: 20,
      HealingPlant5: 35,
    },
    aiValue: 1000,
  },
  {
    key: 'HealingPlant3',
    name: 'Healing Plant 3',
    hurryAnger: 2,
    additionalEvents: {
      HealingPlant4: 50,
      HealingPlant6: 90,
    },
    aiValue: 1000,
  },
  {
    key: 'HealingPlant4',
    name: 'Healing Plant 4',
    populationChange: -1,
    aiValue: 1000,
  },
  {
    key: 'HealingPlant5',
    name: 'Healing Plant 5',
    health: 1,
    aiValue: 1000,
  },
  {
    key: 'HealingPlant6',
    name: 'Healing Plant 6',
    health: 2,
    aiValue: 1000,
  },
  {
    key: 'GreatBeast1',
    name: 'Great Beast 1',
    plotExtraYields: {
      Food: 1,
    },
    aiValue: 1000,
  },
  {
    key: 'GreatBeast2',
    name: 'Great Beast 2',
    pickCity: true,
    gold: -15,
    populationChange: 1,
    aiValue: 1000,
  },
  {
    key: 'GreatBeast3',
    name: 'Great Beast 3',
    ownCallback: 'doGreatBeast3',
    aiValue: 1000,
  },
  {
    key: 'ControversialPhilosopher1',
    name: 'Controversial Philosopher 1',
    happyTurns: 15,
    aiValue: 1000,
  },
  {
    key: 'ControversialPhilosopher2',
    name: 'Controversial Philosopher 2',
    pickCity: true,
    happy: -1,
    freeSpecialistCounts: {
      Scientist: 1,
    },
    aiValue: 1000,
  },
  {
    key: 'ControversialPhilosopher3',
    name: 'Controversial Philosopher 3',
    pickCity: true,
    gold: -100,
    buildingClass: 'Academy',
    buildingChange: 1,
    happy: -2,
    aiValue: 1000,
  },
  {
    key: 'DefectingAgent1',
    name: 'Defecting Agent 1',
    espionagePoints: -300,
    aiValue: 1000,
  },
  {
    key: 'DefectingAgent2',
    name: 'Defecting Agent 2',
    gold: -50,
    additionalEvents: {
      DefectingAgent3: 50,
    },
    aiValue: 1000,
  },
  {
    key: 'DefectingAgent3',
    name: 'Defecting Agent 3',
    attitudeModifier: -2,
    aiValue: 1000,
  },
  {
    key: 'Jail1',
    name: 'Jail 1',
    pickCity: true,
    happy: -1,
    aiValue: 1000,
  },
  {
    key: 'Jail2',
    name: 'Jail 2',
    gold: -100,
    aiValue: 1000,
  },
  {
    key: 'SpyDiscovered1',
    name: 'Spy Discovered 1',
    espionagePoints: 400,
    ourAttitudeModifier: 2,
    attitudeModifier: 2,
    aiValue: 1000,
  },
  {
    key: 'SpyDiscovered2',
    name: 'Spy Discovered 2',
    gold: -300,
    espionagePoints: 300,
    unitClass: 'GreatSpy',
    numFreeUnits: 1,
    aiValue: 1000,
  },
  {
    key: 'SpyDiscovered3',
    name: 'Spy Discovered 3',
    declareWar: true,
    freeUnitSupport: 20,
    happyTurns: 30,
    ownCallback: 'doSpyDiscovered3',
    ownCanDo: 'canDoSpyDiscovered3',
    aiValue: 1000,
  },
  {
    key: 'NuclearProtest1',
    name: 'Nuclear Protest 1',
    happy: 3,
    ownCallback: 'doNuclearProtest1',
    aiValue: 600,
  },
  {
    key: 'NuclearProtest2',
    name: 'Nuclear Protest 2',
    pickCity: true,
    happy: -2,
    aiValue: 1000,
  },
  {
    key: 'NuclearProtest3',
    name: 'Nuclear Protest 3',
    gold: -400,
    aiValue: 1000,
  },
  {
    key: 'BetterCoal1',
    name: 'Better Coal 1',
    buildingExtraYields: [
      {
        buildingClass: 'CoalPlant',
        yieldType: 'Production',
        extraYield: 4,
      },
    ],
    aiValue: 1000,
  },
  {
    key: 'BetterCoal2',
    name: 'Better Coal 2',
    buildingExtraYields: [
      {
        buildingClass: 'Drydock',
        yieldType: 'Production',
        extraYield: 2,
      },
    ],
    buildingExtraHealths: {
      Drydock: 1,
    },
    aiValue: 1000,
  },
  {
    key: 'BrokenDam1',
    name: 'Broken Dam 1',
    pickCity: true,
    buildingClass: 'HydroPlant',
    buildingChange: -1,
    hurryAnger: 1,
    populationChange: -1,
    aiValue: 1000,
  },
  {
    key: 'BrokenDam2',
    name: 'Broken Dam 2',
    pickCity: true,
    gold: -260,
    hurryAnger: 1,
    populationChange: -1,
    aiValue: 1000,
  },
  {
    key: 'BrokenDam3',
    name: 'Broken Dam 3',
    pickCity: true,
    gold: -360,
    populationChange: -1,
    aiValue: 1000,
  },
  {
    key: 'Rabbi1',
    name: 'Rabbi 1',
    pickCity: true,
    convertOwnCities: 5,
    convertOtherCities: 3,
    aiValue: 1000,
  },
  {
    key: 'Rabbi2',
    name: 'Rabbi 2',
    pickCity: true,
    gold: -100,
    freeSpecialistCounts: {
      Scientist: 1,
    },
    aiValue: 1000,
  },
  {
    key: 'Rabbi3',
    name: 'Rabbi 3',
    pickCity: true,
    buildingExtraCommerces: [
      {
        buildingClass: 'JewishMonastery',
        commerceType: 'Culture',
        extraCommerce: 8,
      },
      {
        buildingClass: 'JewishMonastery',
        commerceType: 'Gold',
        extraCommerce: 5,
      },
    ],
    aiValue: 1000,
  },
  {
    key: 'GoldenBuddha1',
    name: 'Golden Buddha 1',
    pickCity: true,
    gold: 180,
    randomGold: 20,
    aiValue: 1000,
  },
  {
    key: 'GoldenBuddha2',
    name: 'Golden Buddha 2',
    pickCity: true,
    buildingExtraCommerces: [
      {
        buildingClass: 'Forge',
        commerceType: 'Culture',
        extraCommerce: 6,
      },
    ],
    aiValue: 1000,
  },
  {
    key: 'GoldenBuddha3',
    name: 'Golden Buddha 3',
    gold: -70,
    culture: 350,
    aiValue: 1000,
  },
  {
    key: 'PreachingResearcher1',
    name: 'Preaching Researcher 1',
    pickCity: true,
    buildingExtraCommerces: [
      {
        buildingClass: 'ChristianMonastery',
        commerceType: 'Culture',
        extraCommerce: 2,
      },
    ],
    aiValue: 1000,
  },
  {
    key: 'PreachingResearcher2',
    name: 'Preaching Researcher 2',
    pickCity: true,
    gold: -120,
    buildingExtraCommerces: [
      {
        buildingClass: 'ChristianMonastery',
        commerceType: 'Research',
        extraCommerce: 4,
      },
      {
        buildingClass: 'ChristianMonastery',
        commerceType: 'Culture',
        extraCommerce: 2,
      },
    ],
    aiValue: 1000,
  },
  {
    key: 'Toxcatl1',
    name: 'Toxcatl 1',
    pickCity: true,
    hurryAnger: 2,
    aiValue: 1000,
  },
  {
    key: 'Toxcatl2',
    name: 'Toxcatl 2',
    pickCity: true,
    gold: -65,
    unitImmobileTurns: 3,
    aiValue: 1000,
  },
  {
    key: 'DissidentPriest1',
    name: 'Dissident Priest 1',
    pickCity: true,
    hurryAnger: 1,
    revoltTurns: 2,
    aiValue: 1000,
  },
  {
    key: 'DissidentPriest2',
    name: 'Dissident Priest 2',
    hurryAnger: 1,
    aiValue: 1000,
  },
  {
    key: 'DissidentPriest3',
    name: 'Dissident Priest 3',
    gold: -200,
    buildingExtraCommerces: [
      {
        buildingClass: 'Library',
        commerceType: 'Research',
        extraCommerce: 2,
      },
      {
        buildingClass: 'Library',
        commerceType: 'Culture',
        extraCommerce: 2,
      },
    ],
    aiValue: 1000,
  },
  {
    key: 'PastureBuilt1',
    name: 'Pasture Built 1',
    improvementType: 'Pasture',
    improvementChange: 1,
    routeType: 'Road',
    routeChange: 1,
    aiValue: 1000,
  },
  {
    key: 'RogueStation1',
    name: 'Rogue Station 1',
    pickCity: true,
    espionagePoints: -150,
    buildingClass: 'BroadcastTower',
    buildingChange: -1,
    aiValue: 1000,
  },
  {
    key: 'RogueStation2',
    name: 'Rogue Station 2',
    pickCity: true,
    hurryAnger: 1,
    aiValue: 1000,
  },
  {
    key: 'RogueStation3',
    name: 'Rogue Station 3',
    buildingExtraYields: [
      {
        buildingClass: 'Factory',
        yieldType: 'Production',
        extraYield: 2,
      },
    ],
    hurryAnger: 2,
    aiValue: 1000,
  },
  {
    key: 'Antimonarchists1',
    name: 'Antimonarchists 1',
    buildingExtraHappies: {
      Palace: 3,
    },
    aiValue: 1000,
  },
  {
    key: 'Antimonarchists2',
    name: 'Antimonarchists 2',
    buildingExtraCommerces: [
      {
        buildingClass: 'JewishSynagogue',
        commerceType: 'Gold',
        extraCommerce: 2,
      },
      {
        buildingClass: 'HinduMandir',
        commerceType: 'Gold',
        extraCommerce: 2,
      },
      {
        buildingClass: 'BuddhistStupa',
        commerceType: 'Gold',
        extraCommerce: 2,
      },
      {
        buildingClass: 'ConfucianAcademy',
        commerceType: 'Gold',
        extraCommerce: 2,
      },
      {
        buildingClass: 'ChristianCathedral',
        commerceType: 'Gold',
        extraCommerce: 2,
      },
      {
        buildingClass: 'TaoistPagoda',
        commerceType: 'Gold',
        extraCommerce: 2,
      },
      {
        buildingClass: 'IslamicMosque',
        commerceType: 'Gold',
        extraCommerce: 2,
      },
    ],
    aiValue: 1000,
  },
  {
    key: 'Impeachment1',
    name: 'Impeachment 1',
    happyTurns: 10,
    aiValue: 1000,
  },
  {
    key: 'Impeachment2',
    name: 'Impeachment 2',
    pickCity: true,
    buildingExtraYields: [
      {
        buildingClass: 'Courthouse',
        yieldType: 'Production',
        extraYield: 2,
      },
    ],
    revoltTurns: 2,
    aiValue: 1000,
  },
];

export default events;
