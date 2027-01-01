"use strict";
// Made by tools/make-tables.py from Beyond the Sword 3.19: change that, not this.
Object.defineProperty(exports, "__esModule", { value: true });
exports.improvements = void 0;
exports.improvements = [
    {
        "key": "LandWorked",
        "name": "Land Worked",
        "airBombDefense": -1,
        "graphicalOnly": true
    },
    {
        "key": "WaterWorked",
        "name": "Water Worked",
        "airBombDefense": -1,
        "graphicalOnly": true
    },
    {
        "key": "CityRuins",
        "name": "City Ruins",
        "airBombDefense": -1
    },
    {
        "key": "TribalVillage",
        "name": "Tribal Village",
        "goody": true,
        "tilesPerGoody": 40,
        "goodyRange": 3,
        "airBombDefense": -1,
        "terrainMakesValids": {
            "Grassland": 1,
            "Plains": 1,
            "Desert": 1,
            "Tundra": 1
        },
        "featureMakesValids": {
            "Jungle": 1,
            "Forest": 1
        }
    },
    {
        "key": "Farm",
        "name": "Farm",
        "prereqNatureYields": {
            "food": 1
        },
        "irrigatedYieldChange": {
            "food": 1
        },
        "freshWaterMakesValid": true,
        "requiresFlatlands": true,
        "requiresIrrigation": true,
        "carriesIrrigation": true,
        "airBombDefense": 5,
        "pillageGold": 5,
        "terrainMakesValids": {
            "Grassland": 1,
            "Plains": 1
        },
        "bonusTypeStructs": [
            {
                "bonusType": "Corn",
                "bonusMakesValid": true,
                "bonusTrade": true,
                "yieldChanges": {
                    "food": 2
                }
            },
            {
                "bonusType": "Rice",
                "bonusMakesValid": true,
                "bonusTrade": true,
                "yieldChanges": {
                    "food": 1
                }
            },
            {
                "bonusType": "Wheat",
                "bonusMakesValid": true,
                "bonusTrade": true,
                "yieldChanges": {
                    "food": 2
                }
            }
        ],
        "techYieldChanges": [
            {
                "prereqTech": "Biology",
                "techYields": {
                    "food": 1
                }
            }
        ]
    },
    {
        "key": "FishingBoats",
        "name": "Fishing Boats",
        "water": true,
        "airBombDefense": 5,
        "pillageGold": 5,
        "bonusTypeStructs": [
            {
                "bonusType": "Clam",
                "bonusMakesValid": true,
                "bonusTrade": true,
                "yieldChanges": {
                    "food": 2
                }
            },
            {
                "bonusType": "Crab",
                "bonusMakesValid": true,
                "bonusTrade": true,
                "yieldChanges": {
                    "food": 2
                }
            },
            {
                "bonusType": "Fish",
                "bonusMakesValid": true,
                "bonusTrade": true,
                "yieldChanges": {
                    "food": 3
                }
            }
        ]
    },
    {
        "key": "WhalingBoats",
        "name": "Whaling Boats",
        "water": true,
        "airBombDefense": 5,
        "pillageGold": 5,
        "bonusTypeStructs": [
            {
                "bonusType": "Whale",
                "bonusMakesValid": true,
                "bonusTrade": true,
                "yieldChanges": {
                    "production": 1,
                    "commerce": 2
                }
            }
        ]
    },
    {
        "key": "Mine",
        "name": "Mine",
        "yieldChanges": {
            "production": 2
        },
        "hillsMakesValid": true,
        "airBombDefense": 10,
        "pillageGold": 10,
        "bonusTypeStructs": [
            {
                "bonusType": "Aluminum",
                "bonusMakesValid": true,
                "bonusTrade": true,
                "discoverRand": 10000,
                "yieldChanges": {
                    "production": 1,
                    "commerce": 1
                }
            },
            {
                "bonusType": "Coal",
                "bonusMakesValid": true,
                "bonusTrade": true,
                "discoverRand": 10000,
                "yieldChanges": {
                    "production": 1
                }
            },
            {
                "bonusType": "Copper",
                "bonusMakesValid": true,
                "bonusTrade": true,
                "discoverRand": 10000,
                "yieldChanges": {
                    "production": 1
                }
            },
            {
                "bonusType": "Gems",
                "bonusMakesValid": true,
                "bonusTrade": true,
                "discoverRand": 10000,
                "yieldChanges": {
                    "production": -1,
                    "commerce": 5
                }
            },
            {
                "bonusType": "Gold",
                "bonusMakesValid": true,
                "bonusTrade": true,
                "discoverRand": 10000,
                "yieldChanges": {
                    "production": -1,
                    "commerce": 6
                }
            },
            {
                "bonusType": "Iron",
                "bonusMakesValid": true,
                "bonusTrade": true,
                "discoverRand": 10000,
                "yieldChanges": {
                    "production": 1
                }
            },
            {
                "bonusType": "Silver",
                "bonusMakesValid": true,
                "bonusTrade": true,
                "discoverRand": 10000,
                "yieldChanges": {
                    "production": -1,
                    "commerce": 4
                }
            },
            {
                "bonusType": "Uranium",
                "bonusMakesValid": true,
                "bonusTrade": true,
                "discoverRand": 10000,
                "yieldChanges": {
                    "commerce": 3
                }
            }
        ],
        "routeYieldChanges": [
            {
                "routeType": "Railroad",
                "routeYields": {
                    "production": 1
                }
            }
        ]
    },
    {
        "key": "Workshop",
        "name": "Workshop",
        "prereqNatureYields": {
            "food": 1
        },
        "yieldChanges": {
            "food": -1,
            "production": 1
        },
        "freshWaterMakesValid": true,
        "requiresFlatlands": true,
        "airBombDefense": 5,
        "pillageGold": 5,
        "terrainMakesValids": {
            "Grassland": 1,
            "Plains": 1
        },
        "techYieldChanges": [
            {
                "prereqTech": "Guilds",
                "techYields": {
                    "production": 1
                }
            },
            {
                "prereqTech": "Chemistry",
                "techYields": {
                    "production": 1
                }
            }
        ]
    },
    {
        "key": "Lumbermill",
        "name": "Lumbermill",
        "yieldChanges": {
            "production": 1
        },
        "riverSideYieldChange": {
            "commerce": 1
        },
        "requiresFeature": true,
        "airBombDefense": 5,
        "pillageGold": 5,
        "featureMakesValids": {
            "Forest": 1
        },
        "routeYieldChanges": [
            {
                "routeType": "Railroad",
                "routeYields": {
                    "production": 1
                }
            }
        ]
    },
    {
        "key": "Windmill",
        "name": "Windmill",
        "yieldChanges": {
            "food": 1,
            "commerce": 1
        },
        "hillsMakesValid": true,
        "airBombDefense": 5,
        "pillageGold": 5,
        "techYieldChanges": [
            {
                "prereqTech": "ReplaceableParts",
                "techYields": {
                    "production": 1
                }
            },
            {
                "prereqTech": "Electricity",
                "techYields": {
                    "commerce": 1
                }
            }
        ]
    },
    {
        "key": "Watermill",
        "name": "Watermill",
        "yieldChanges": {
            "production": 1
        },
        "riverSideMakesValid": true,
        "requiresFlatlands": true,
        "requiresRiverSide": true,
        "airBombDefense": 5,
        "pillageGold": 5,
        "techYieldChanges": [
            {
                "prereqTech": "ReplaceableParts",
                "techYields": {
                    "production": 1
                }
            },
            {
                "prereqTech": "Electricity",
                "techYields": {
                    "commerce": 2
                }
            }
        ]
    },
    {
        "key": "Plantation",
        "name": "Plantation",
        "airBombDefense": 5,
        "pillageGold": 5,
        "bonusTypeStructs": [
            {
                "bonusType": "Banana",
                "bonusMakesValid": true,
                "bonusTrade": true,
                "yieldChanges": {
                    "food": 2
                }
            },
            {
                "bonusType": "Dye",
                "bonusMakesValid": true,
                "bonusTrade": true,
                "yieldChanges": {
                    "commerce": 4
                }
            },
            {
                "bonusType": "Incense",
                "bonusMakesValid": true,
                "bonusTrade": true,
                "yieldChanges": {
                    "commerce": 5
                }
            },
            {
                "bonusType": "Silk",
                "bonusMakesValid": true,
                "bonusTrade": true,
                "yieldChanges": {
                    "commerce": 3
                }
            },
            {
                "bonusType": "Spices",
                "bonusMakesValid": true,
                "bonusTrade": true,
                "yieldChanges": {
                    "food": 1,
                    "commerce": 2
                }
            },
            {
                "bonusType": "Sugar",
                "bonusMakesValid": true,
                "bonusTrade": true,
                "yieldChanges": {
                    "food": 1,
                    "commerce": 1
                }
            }
        ]
    },
    {
        "key": "Quarry",
        "name": "Quarry",
        "airBombDefense": 10,
        "pillageGold": 5,
        "bonusTypeStructs": [
            {
                "bonusType": "Marble",
                "bonusMakesValid": true,
                "bonusTrade": true,
                "yieldChanges": {
                    "production": 1,
                    "commerce": 2
                }
            },
            {
                "bonusType": "Stone",
                "bonusMakesValid": true,
                "bonusTrade": true,
                "yieldChanges": {
                    "production": 2
                }
            }
        ],
        "routeYieldChanges": [
            {
                "routeType": "Railroad",
                "routeYields": {
                    "production": 1
                }
            }
        ]
    },
    {
        "key": "Pasture",
        "name": "Pasture",
        "airBombDefense": 5,
        "pillageGold": 5,
        "bonusTypeStructs": [
            {
                "bonusType": "Cow",
                "bonusMakesValid": true,
                "bonusTrade": true,
                "yieldChanges": {
                    "food": 1,
                    "production": 2
                }
            },
            {
                "bonusType": "Horse",
                "bonusMakesValid": true,
                "bonusTrade": true,
                "yieldChanges": {
                    "production": 2,
                    "commerce": 1
                }
            },
            {
                "bonusType": "Pig",
                "bonusMakesValid": true,
                "bonusTrade": true,
                "yieldChanges": {
                    "food": 3
                }
            },
            {
                "bonusType": "Sheep",
                "bonusMakesValid": true,
                "bonusTrade": true,
                "yieldChanges": {
                    "food": 2,
                    "commerce": 1
                }
            }
        ]
    },
    {
        "key": "Camp",
        "name": "Camp",
        "airBombDefense": 5,
        "pillageGold": 5,
        "bonusTypeStructs": [
            {
                "bonusType": "Deer",
                "bonusMakesValid": true,
                "bonusTrade": true,
                "yieldChanges": {
                    "food": 2
                }
            },
            {
                "bonusType": "Fur",
                "bonusMakesValid": true,
                "bonusTrade": true,
                "yieldChanges": {
                    "commerce": 3
                }
            },
            {
                "bonusType": "Ivory",
                "bonusMakesValid": true,
                "bonusTrade": true,
                "yieldChanges": {
                    "production": 1,
                    "commerce": 1
                }
            }
        ]
    },
    {
        "key": "Well",
        "name": "Well",
        "airBombDefense": 10,
        "pillageGold": 10,
        "bonusTypeStructs": [
            {
                "bonusType": "Oil",
                "bonusMakesValid": true,
                "bonusTrade": true,
                "yieldChanges": {
                    "production": 2,
                    "commerce": 1
                }
            }
        ]
    },
    {
        "key": "OffshorePlatform",
        "name": "Offshore Platform",
        "water": true,
        "airBombDefense": 10,
        "pillageGold": 10,
        "bonusTypeStructs": [
            {
                "bonusType": "Oil",
                "bonusMakesValid": true,
                "bonusTrade": true,
                "yieldChanges": {
                    "production": 2,
                    "commerce": 1
                }
            }
        ]
    },
    {
        "key": "Winery",
        "name": "Winery",
        "airBombDefense": 5,
        "pillageGold": 10,
        "bonusTypeStructs": [
            {
                "bonusType": "Wine",
                "bonusMakesValid": true,
                "bonusTrade": true,
                "yieldChanges": {
                    "food": 1,
                    "commerce": 2
                }
            }
        ]
    },
    {
        "key": "Cottage",
        "name": "Cottage",
        "prereqNatureYields": {
            "food": 1
        },
        "yieldChanges": {
            "commerce": 1
        },
        "freshWaterMakesValid": true,
        "upgradeTime": 10,
        "airBombDefense": 5,
        "pillageGold": 10,
        "terrainMakesValids": {
            "Grassland": 1,
            "Plains": 1
        },
        "improvementUpgrade": "Hamlet"
    },
    {
        "key": "Hamlet",
        "name": "Hamlet",
        "yieldChanges": {
            "commerce": 2
        },
        "upgradeTime": 20,
        "airBombDefense": 5,
        "pillageGold": 15,
        "improvementPillage": "Cottage",
        "improvementUpgrade": "Village"
    },
    {
        "key": "Village",
        "name": "Village",
        "yieldChanges": {
            "commerce": 3
        },
        "upgradeTime": 40,
        "airBombDefense": 5,
        "pillageGold": 20,
        "improvementPillage": "Hamlet",
        "improvementUpgrade": "Town",
        "techYieldChanges": [
            {
                "prereqTech": "PrintingPress",
                "techYields": {
                    "commerce": 1
                }
            }
        ]
    },
    {
        "key": "Town",
        "name": "Town",
        "yieldChanges": {
            "commerce": 4
        },
        "airBombDefense": 5,
        "pillageGold": 25,
        "improvementPillage": "Village",
        "techYieldChanges": [
            {
                "prereqTech": "PrintingPress",
                "techYields": {
                    "commerce": 1
                }
            }
        ]
    },
    {
        "key": "Fort",
        "name": "Fort",
        "actsAsCity": true,
        "airBombDefense": 20,
        "defenseModifier": 25,
        "outsideBorders": true,
        "terrainMakesValids": {
            "Grassland": 1,
            "Plains": 1,
            "Desert": 1,
            "Tundra": 1,
            "Ice": 1
        }
    },
    {
        "key": "ForestPreserve",
        "name": "Forest Preserve",
        "riverSideYieldChange": {
            "commerce": 1
        },
        "requiresFeature": true,
        "featureGrowth": 64,
        "airBombDefense": 20,
        "happiness": 1,
        "featureMakesValids": {
            "Forest": 1,
            "Jungle": 1
        }
    }
];
exports.default = exports.improvements;
//# sourceMappingURL=improvements.js.map