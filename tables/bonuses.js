"use strict";
// Made by tools/make-tables.py from Beyond the Sword 3.19: change that, not this.
Object.defineProperty(exports, "__esModule", { value: true });
exports.bonuses = void 0;
exports.bonuses = [
    {
        "key": "Aluminum",
        "name": "Aluminum",
        "bonusClassType": "Modern",
        "techReveal": "Industrialism",
        "techCityTrade": "Mining",
        "yieldChanges": {
            "production": 1
        },
        "aiTradeModifier": 10,
        "placementOrder": 2,
        "constAppearance": 100,
        "minAreaSize": 3,
        "rands": {
            "randApp1": 10,
            "randApp2": 10
        },
        "player": 100,
        "hills": true,
        "terrainBooleans": {
            "Plains": 1,
            "Desert": 1,
            "Tundra": 1
        }
    },
    {
        "key": "Coal",
        "name": "Coal",
        "bonusClassType": "General",
        "techReveal": "SteamPower",
        "techCityTrade": "Mining",
        "yieldChanges": {
            "production": 1
        },
        "placementOrder": 2,
        "constAppearance": 100,
        "minAreaSize": 3,
        "rands": {
            "randApp1": 10,
            "randApp2": 10
        },
        "player": 100,
        "unique": 4,
        "hills": true,
        "terrainBooleans": {
            "Grassland": 1,
            "Plains": 1
        }
    },
    {
        "key": "Copper",
        "name": "Copper",
        "bonusClassType": "Rush",
        "techReveal": "BronzeWorking",
        "techCityTrade": "Mining",
        "yieldChanges": {
            "production": 1
        },
        "aiTradeModifier": 10,
        "placementOrder": 1,
        "constAppearance": 100,
        "minAreaSize": 3,
        "rands": {
            "randApp1": 10,
            "randApp2": 10
        },
        "player": 50,
        "tilesPer": 128,
        "hills": true,
        "flatlands": true,
        "noRiverSide": true,
        "terrainBooleans": {
            "Grassland": 1,
            "Plains": 1,
            "Desert": 1,
            "Tundra": 1,
            "Ice": 1
        }
    },
    {
        "key": "Horse",
        "name": "Horse",
        "bonusClassType": "Rush",
        "techReveal": "AnimalHusbandry",
        "techCityTrade": "AnimalHusbandry",
        "yieldChanges": {
            "production": 1
        },
        "placementOrder": 1,
        "constAppearance": 100,
        "minAreaSize": 3,
        "rands": {
            "randApp1": 10,
            "randApp2": 10
        },
        "player": 100,
        "tilesPer": 256,
        "unique": 6,
        "flatlands": true,
        "noRiverSide": true,
        "terrainBooleans": {
            "Grassland": 1,
            "Plains": 1,
            "Tundra": 1
        }
    },
    {
        "key": "Iron",
        "name": "Iron",
        "bonusClassType": "Rush",
        "techReveal": "IronWorking",
        "techCityTrade": "Mining",
        "yieldChanges": {
            "production": 1
        },
        "aiTradeModifier": 10,
        "constAppearance": 100,
        "minAreaSize": 3,
        "rands": {
            "randApp1": 10,
            "randApp2": 10
        },
        "player": 100,
        "tilesPer": 128,
        "unique": 7,
        "hills": true,
        "flatlands": true,
        "noRiverSide": true,
        "terrainBooleans": {
            "Grassland": 1,
            "Plains": 1,
            "Desert": 1,
            "Tundra": 1,
            "Ice": 1
        }
    },
    {
        "key": "Marble",
        "name": "Marble",
        "bonusClassType": "Wonder",
        "techCityTrade": "Masonry",
        "yieldChanges": {
            "production": 1
        },
        "placementOrder": 3,
        "constAppearance": 100,
        "minAreaSize": 3,
        "rands": {
            "randApp1": 10,
            "randApp2": 10
        },
        "player": 50,
        "hills": true,
        "flatlands": true,
        "noRiverSide": true,
        "normalize": true,
        "terrainBooleans": {
            "Plains": 1,
            "Tundra": 1,
            "Ice": 1
        }
    },
    {
        "key": "Oil",
        "name": "Oil",
        "bonusClassType": "Modern",
        "techReveal": "ScientificMethod",
        "techCityTrade": "Combustion",
        "yieldChanges": {
            "production": 1
        },
        "aiTradeModifier": 20,
        "constAppearance": 100,
        "minAreaSize": 3,
        "rands": {
            "randApp1": 10,
            "randApp2": 10
        },
        "player": 150,
        "tilesPer": 512,
        "minLandPercent": 70,
        "unique": 7,
        "flatlands": true,
        "noRiverSide": true,
        "terrainBooleans": {
            "Desert": 1,
            "Tundra": 1,
            "Ice": 1,
            "Ocean": 1
        },
        "featureBooleans": {
            "Jungle": 1
        },
        "featureTerrainBooleans": {
            "Grassland": 1
        }
    },
    {
        "key": "Stone",
        "name": "Stone",
        "bonusClassType": "Wonder",
        "techCityTrade": "Masonry",
        "yieldChanges": {
            "production": 1
        },
        "placementOrder": 3,
        "constAppearance": 100,
        "minAreaSize": 3,
        "rands": {
            "randApp1": 10,
            "randApp2": 10
        },
        "player": 50,
        "hills": true,
        "flatlands": true,
        "noRiverSide": true,
        "normalize": true,
        "terrainBooleans": {
            "Plains": 1,
            "Desert": 1
        }
    },
    {
        "key": "Uranium",
        "name": "Uranium",
        "bonusClassType": "Modern",
        "techReveal": "Physics",
        "techCityTrade": "Fission",
        "aiTradeModifier": 30,
        "placementOrder": 2,
        "constAppearance": 100,
        "minAreaSize": 3,
        "rands": {
            "randApp1": 10,
            "randApp2": 10
        },
        "player": 100,
        "unique": 6,
        "hills": true,
        "flatlands": true,
        "noRiverSide": true,
        "terrainBooleans": {
            "Grassland": 1,
            "Plains": 1,
            "Desert": 1,
            "Tundra": 1,
            "Ice": 1
        },
        "featureBooleans": {
            "Jungle": 1,
            "Forest": 1
        },
        "featureTerrainBooleans": {
            "Grassland": 1,
            "Plains": 1,
            "Desert": 1,
            "Tundra": 1,
            "Ice": 1
        }
    },
    {
        "key": "Banana",
        "name": "Banana",
        "bonusClassType": "General",
        "techCityTrade": "Calendar",
        "yieldChanges": {
            "food": 1
        },
        "health": 1,
        "placementOrder": 4,
        "constAppearance": 50,
        "minAreaSize": 3,
        "rands": {
            "randApp1": 25,
            "randApp2": 25
        },
        "tilesPer": 16,
        "unique": 2,
        "area": true,
        "flatlands": true,
        "normalize": true,
        "featureBooleans": {
            "Jungle": 1
        },
        "featureTerrainBooleans": {
            "Grassland": 1
        }
    },
    {
        "key": "Clam",
        "name": "Clam",
        "bonusClassType": "General",
        "yieldChanges": {
            "food": 1
        },
        "health": 1,
        "placementOrder": 6,
        "constAppearance": 50,
        "minAreaSize": 10,
        "maxLatitude": 50,
        "rands": {
            "randApp1": 25,
            "randApp2": 25
        },
        "tilesPer": 32,
        "unique": 1,
        "normalize": true,
        "terrainBooleans": {
            "Coast": 1
        }
    },
    {
        "key": "Corn",
        "name": "Corn",
        "bonusClassType": "Grain",
        "techCityTrade": "Agriculture",
        "yieldChanges": {
            "food": 1
        },
        "health": 1,
        "placementOrder": 4,
        "constAppearance": 50,
        "minAreaSize": 3,
        "rands": {
            "randApp1": 25,
            "randApp2": 25
        },
        "tilesPer": 16,
        "area": true,
        "flatlands": true,
        "noRiverSide": true,
        "normalize": true,
        "terrainBooleans": {
            "Grassland": 1
        }
    },
    {
        "key": "Cow",
        "name": "Cow",
        "bonusClassType": "Livestock",
        "techCityTrade": "AnimalHusbandry",
        "yieldChanges": {
            "food": 1
        },
        "health": 1,
        "placementOrder": 4,
        "constAppearance": 50,
        "minAreaSize": 3,
        "maxLatitude": 50,
        "rands": {
            "randApp1": 25,
            "randApp2": 25
        },
        "tilesPer": 16,
        "area": true,
        "flatlands": true,
        "noRiverSide": true,
        "normalize": true,
        "terrainBooleans": {
            "Grassland": 1,
            "Plains": 1
        }
    },
    {
        "key": "Crab",
        "name": "Crab",
        "bonusClassType": "General",
        "yieldChanges": {
            "food": 1
        },
        "health": 1,
        "placementOrder": 6,
        "constAppearance": 50,
        "minAreaSize": 10,
        "minLatitude": 40,
        "rands": {
            "randApp1": 25,
            "randApp2": 25
        },
        "tilesPer": 32,
        "unique": 1,
        "normalize": true,
        "terrainBooleans": {
            "Coast": 1
        }
    },
    {
        "key": "Deer",
        "name": "Deer",
        "bonusClassType": "General",
        "techCityTrade": "Hunting",
        "yieldChanges": {
            "food": 1
        },
        "health": 1,
        "placementOrder": 4,
        "constAppearance": 50,
        "minAreaSize": 3,
        "minLatitude": 30,
        "rands": {
            "randApp1": 25,
            "randApp2": 25
        },
        "tilesPer": 16,
        "unique": 2,
        "area": true,
        "hills": true,
        "flatlands": true,
        "normalize": true,
        "terrainBooleans": {
            "Tundra": 1
        },
        "featureBooleans": {
            "Forest": 1
        },
        "featureTerrainBooleans": {
            "Tundra": 1
        }
    },
    {
        "key": "Fish",
        "name": "Fish",
        "bonusClassType": "General",
        "yieldChanges": {
            "food": 1
        },
        "health": 1,
        "placementOrder": 6,
        "constAppearance": 50,
        "minAreaSize": 10,
        "rands": {
            "randApp1": 25,
            "randApp2": 25
        },
        "tilesPer": 32,
        "unique": 1,
        "normalize": true,
        "terrainBooleans": {
            "Coast": 1,
            "Ocean": 1
        }
    },
    {
        "key": "Pig",
        "name": "Pig",
        "bonusClassType": "Livestock",
        "techCityTrade": "AnimalHusbandry",
        "yieldChanges": {
            "food": 1
        },
        "health": 1,
        "placementOrder": 4,
        "constAppearance": 50,
        "minAreaSize": 3,
        "minLatitude": 10,
        "maxLatitude": 50,
        "rands": {
            "randApp1": 25,
            "randApp2": 25
        },
        "tilesPer": 16,
        "area": true,
        "hills": true,
        "flatlands": true,
        "noRiverSide": true,
        "normalize": true,
        "terrainBooleans": {
            "Grassland": 1
        },
        "featureBooleans": {
            "Jungle": 1
        },
        "featureTerrainBooleans": {
            "Grassland": 1
        }
    },
    {
        "key": "Rice",
        "name": "Rice",
        "bonusClassType": "Grain",
        "techCityTrade": "Agriculture",
        "yieldChanges": {
            "food": 1
        },
        "health": 1,
        "placementOrder": 4,
        "constAppearance": 50,
        "minAreaSize": 3,
        "maxLatitude": 40,
        "rands": {
            "randApp1": 25,
            "randApp2": 25
        },
        "tilesPer": 16,
        "area": true,
        "flatlands": true,
        "noRiverSide": true,
        "normalize": true,
        "terrainBooleans": {
            "Grassland": 1
        },
        "featureBooleans": {
            "Jungle": 1
        },
        "featureTerrainBooleans": {
            "Grassland": 1
        }
    },
    {
        "key": "Sheep",
        "name": "Sheep",
        "bonusClassType": "Livestock",
        "techCityTrade": "AnimalHusbandry",
        "yieldChanges": {
            "food": 1
        },
        "health": 1,
        "placementOrder": 4,
        "constAppearance": 50,
        "minAreaSize": 3,
        "minLatitude": 30,
        "rands": {
            "randApp1": 25,
            "randApp2": 25
        },
        "tilesPer": 16,
        "area": true,
        "hills": true,
        "flatlands": true,
        "noRiverSide": true,
        "normalize": true,
        "terrainBooleans": {
            "Grassland": 1,
            "Plains": 1
        }
    },
    {
        "key": "Wheat",
        "name": "Wheat",
        "bonusClassType": "Grain",
        "techCityTrade": "Agriculture",
        "yieldChanges": {
            "food": 1
        },
        "health": 1,
        "placementOrder": 4,
        "constAppearance": 50,
        "minAreaSize": 3,
        "rands": {
            "randApp1": 25,
            "randApp2": 25
        },
        "tilesPer": 16,
        "area": true,
        "flatlands": true,
        "noRiverSide": true,
        "normalize": true,
        "terrainBooleans": {
            "Plains": 1
        }
    },
    {
        "key": "Dye",
        "name": "Dye",
        "bonusClassType": "General",
        "techCityTrade": "Calendar",
        "yieldChanges": {
            "commerce": 1
        },
        "happiness": 1,
        "placementOrder": 5,
        "constAppearance": 50,
        "minAreaSize": 3,
        "rands": {
            "randApp1": 25,
            "randApp2": 25
        },
        "player": 100,
        "groupRange": 1,
        "groupRand": 50,
        "area": true,
        "flatlands": true,
        "normalize": true,
        "featureBooleans": {
            "Jungle": 1
        },
        "featureTerrainBooleans": {
            "Grassland": 1
        }
    },
    {
        "key": "Fur",
        "name": "Fur",
        "bonusClassType": "General",
        "techCityTrade": "Hunting",
        "techObsolete": "Plastics",
        "yieldChanges": {
            "commerce": 1
        },
        "happiness": 1,
        "placementOrder": 5,
        "constAppearance": 50,
        "minAreaSize": 3,
        "rands": {
            "randApp1": 25,
            "randApp2": 25
        },
        "player": 100,
        "groupRange": 1,
        "groupRand": 50,
        "area": true,
        "hills": true,
        "flatlands": true,
        "normalize": true,
        "terrainBooleans": {
            "Tundra": 1,
            "Ice": 1
        },
        "featureBooleans": {
            "Forest": 1
        },
        "featureTerrainBooleans": {
            "Tundra": 1,
            "Ice": 1
        }
    },
    {
        "key": "Gems",
        "name": "Gems",
        "bonusClassType": "General",
        "techCityTrade": "Mining",
        "yieldChanges": {
            "commerce": 1
        },
        "happiness": 1,
        "placementOrder": 5,
        "constAppearance": 50,
        "minAreaSize": 3,
        "rands": {
            "randApp1": 25,
            "randApp2": 25
        },
        "player": 67,
        "groupRange": 1,
        "groupRand": 25,
        "area": true,
        "hills": true,
        "flatlands": true,
        "normalize": true,
        "featureBooleans": {
            "Jungle": 1
        },
        "featureTerrainBooleans": {
            "Grassland": 1
        }
    },
    {
        "key": "Gold",
        "name": "Gold",
        "bonusClassType": "General",
        "techCityTrade": "Mining",
        "yieldChanges": {
            "commerce": 1
        },
        "happiness": 1,
        "placementOrder": 5,
        "constAppearance": 50,
        "minAreaSize": 3,
        "rands": {
            "randApp1": 25,
            "randApp2": 25
        },
        "player": 100,
        "groupRange": 1,
        "groupRand": 25,
        "area": true,
        "hills": true,
        "normalize": true,
        "terrainBooleans": {
            "Plains": 1,
            "Desert": 1
        }
    },
    {
        "key": "Incense",
        "name": "Incense",
        "bonusClassType": "General",
        "techCityTrade": "Calendar",
        "yieldChanges": {
            "commerce": 1
        },
        "happiness": 1,
        "placementOrder": 5,
        "constAppearance": 50,
        "minAreaSize": 3,
        "rands": {
            "randApp1": 25,
            "randApp2": 25
        },
        "player": 67,
        "groupRange": 1,
        "groupRand": 50,
        "area": true,
        "flatlands": true,
        "normalize": true,
        "terrainBooleans": {
            "Desert": 1
        }
    },
    {
        "key": "Ivory",
        "name": "Ivory",
        "bonusClassType": "General",
        "techCityTrade": "Hunting",
        "techObsolete": "Industrialism",
        "yieldChanges": {
            "production": 1
        },
        "happiness": 1,
        "placementOrder": 5,
        "constAppearance": 50,
        "minAreaSize": 3,
        "maxLatitude": 40,
        "rands": {
            "randApp1": 25,
            "randApp2": 25
        },
        "player": 100,
        "groupRange": 1,
        "groupRand": 50,
        "area": true,
        "flatlands": true,
        "normalize": true,
        "terrainBooleans": {
            "Plains": 1
        },
        "featureBooleans": {
            "Jungle": 1
        },
        "featureTerrainBooleans": {
            "Grassland": 1
        }
    },
    {
        "key": "Silk",
        "name": "Silk",
        "bonusClassType": "General",
        "techCityTrade": "Calendar",
        "yieldChanges": {
            "commerce": 1
        },
        "happiness": 1,
        "placementOrder": 5,
        "constAppearance": 50,
        "minAreaSize": 3,
        "rands": {
            "randApp1": 25,
            "randApp2": 25
        },
        "player": 100,
        "groupRange": 1,
        "groupRand": 50,
        "area": true,
        "flatlands": true,
        "normalize": true,
        "featureBooleans": {
            "Forest": 1
        },
        "featureTerrainBooleans": {
            "Grassland": 1,
            "Plains": 1
        }
    },
    {
        "key": "Silver",
        "name": "Silver",
        "bonusClassType": "General",
        "techCityTrade": "Mining",
        "yieldChanges": {
            "commerce": 1
        },
        "happiness": 1,
        "placementOrder": 5,
        "constAppearance": 50,
        "minAreaSize": 3,
        "rands": {
            "randApp1": 25,
            "randApp2": 25
        },
        "player": 67,
        "groupRange": 1,
        "groupRand": 25,
        "area": true,
        "hills": true,
        "normalize": true,
        "terrainBooleans": {
            "Tundra": 1,
            "Ice": 1
        }
    },
    {
        "key": "Spices",
        "name": "Spices",
        "bonusClassType": "General",
        "techCityTrade": "Calendar",
        "yieldChanges": {
            "commerce": 1
        },
        "happiness": 1,
        "placementOrder": 5,
        "constAppearance": 50,
        "minAreaSize": 3,
        "maxLatitude": 60,
        "rands": {
            "randApp1": 25,
            "randApp2": 25
        },
        "player": 100,
        "groupRange": 1,
        "groupRand": 50,
        "area": true,
        "flatlands": true,
        "normalize": true,
        "featureBooleans": {
            "Jungle": 1,
            "Forest": 1
        },
        "featureTerrainBooleans": {
            "Grassland": 1,
            "Plains": 1
        }
    },
    {
        "key": "Sugar",
        "name": "Sugar",
        "bonusClassType": "General",
        "techCityTrade": "Calendar",
        "yieldChanges": {
            "food": 1
        },
        "happiness": 1,
        "placementOrder": 5,
        "constAppearance": 50,
        "minAreaSize": 3,
        "rands": {
            "randApp1": 25,
            "randApp2": 25
        },
        "player": 100,
        "groupRange": 1,
        "groupRand": 50,
        "area": true,
        "flatlands": true,
        "normalize": true,
        "featureBooleans": {
            "Jungle": 1
        },
        "featureTerrainBooleans": {
            "Grassland": 1
        }
    },
    {
        "key": "Wine",
        "name": "Wine",
        "bonusClassType": "General",
        "techCityTrade": "Monarchy",
        "yieldChanges": {
            "commerce": 1
        },
        "happiness": 1,
        "placementOrder": 5,
        "constAppearance": 50,
        "minAreaSize": 3,
        "minLatitude": 20,
        "maxLatitude": 50,
        "rands": {
            "randApp1": 25,
            "randApp2": 25
        },
        "player": 100,
        "groupRange": 1,
        "groupRand": 50,
        "area": true,
        "hills": true,
        "flatlands": true,
        "normalize": true,
        "terrainBooleans": {
            "Plains": 1
        }
    },
    {
        "key": "Whale",
        "name": "Whale",
        "bonusClassType": "General",
        "techObsolete": "Combustion",
        "yieldChanges": {
            "food": 1
        },
        "happiness": 1,
        "placementOrder": 6,
        "constAppearance": 50,
        "minAreaSize": 10,
        "minLatitude": 50,
        "rands": {
            "randApp1": 25,
            "randApp2": 25
        },
        "player": 67,
        "unique": 1,
        "normalize": true,
        "terrainBooleans": {
            "Ocean": 1
        }
    },
    {
        "key": "HitMusicals",
        "name": "Hit Musicals",
        "bonusClassType": "General",
        "happiness": 1,
        "placementOrder": -1
    },
    {
        "key": "HitSingles",
        "name": "Hit Singles",
        "bonusClassType": "General",
        "happiness": 1,
        "placementOrder": -1
    },
    {
        "key": "HitMovies",
        "name": "Hit Movies",
        "bonusClassType": "General",
        "happiness": 1,
        "placementOrder": -1
    }
];
exports.default = exports.bonuses;
//# sourceMappingURL=bonuses.js.map