"use strict";
// Made by tools/make-tables.py from Beyond the Sword 3.19: change that, not this.
Object.defineProperty(exports, "__esModule", { value: true });
exports.civics = void 0;
exports.civics = [
    {
        "key": "Despotism",
        "name": "Despotism",
        "civicOptionType": "Government",
        "anarchyLength": 1,
        "upkeep": "Low"
    },
    {
        "key": "HereditaryRule",
        "name": "Hereditary Rule",
        "civicOptionType": "Government",
        "techPrereq": "Monarchy",
        "anarchyLength": 1,
        "upkeep": "Low",
        "happyPerMilitaryUnit": 1
    },
    {
        "key": "Representation",
        "name": "Representation",
        "civicOptionType": "Government",
        "techPrereq": "Constitution",
        "anarchyLength": 1,
        "upkeep": "Medium",
        "largestCityHappiness": 3,
        "specialistExtraCommerces": {
            "research": 3
        }
    },
    {
        "key": "PoliceState",
        "name": "Police State",
        "civicOptionType": "Government",
        "techPrereq": "Fascism",
        "anarchyLength": 1,
        "upkeep": "High",
        "militaryProductionModifier": 25,
        "warWearinessModifier": -50
    },
    {
        "key": "UniversalSuffrage",
        "name": "Universal Suffrage",
        "civicOptionType": "Government",
        "techPrereq": "Democracy",
        "anarchyLength": 1,
        "upkeep": "Medium",
        "hurrys": {
            "Gold": 1
        },
        "improvementYieldChanges": [
            {
                "improvementType": "Town",
                "improvementYields": {
                    "production": 1
                }
            }
        ]
    },
    {
        "key": "Barbarism",
        "name": "Barbarism",
        "civicOptionType": "Legal",
        "anarchyLength": 1,
        "upkeep": "Low"
    },
    {
        "key": "Vassalage",
        "name": "Vassalage",
        "civicOptionType": "Legal",
        "techPrereq": "Feudalism",
        "anarchyLength": 1,
        "upkeep": "High",
        "freeExperience": 2,
        "baseFreeUnits": 5,
        "freeUnitsPopulationPercent": 10
    },
    {
        "key": "Bureaucracy",
        "name": "Bureaucracy",
        "civicOptionType": "Legal",
        "techPrereq": "CivilService",
        "anarchyLength": 1,
        "upkeep": "High",
        "capitalYieldModifiers": {
            "production": 50,
            "commerce": 50
        }
    },
    {
        "key": "Nationhood",
        "name": "Nationhood",
        "civicOptionType": "Legal",
        "techPrereq": "Nationalism",
        "anarchyLength": 1,
        "maxConscript": 3,
        "commerceModifiers": {
            "espionage": 25
        },
        "buildingHappinessChanges": {
            "Barracks": 2
        }
    },
    {
        "key": "FreeSpeech",
        "name": "Free Speech",
        "civicOptionType": "Legal",
        "techPrereq": "Liberalism",
        "anarchyLength": 1,
        "upkeep": "Low",
        "commerceModifiers": {
            "culture": 100
        },
        "improvementYieldChanges": [
            {
                "improvementType": "Town",
                "improvementYields": {
                    "commerce": 2
                }
            }
        ]
    },
    {
        "key": "Tribalism",
        "name": "Tribalism",
        "civicOptionType": "Labor",
        "anarchyLength": 1,
        "upkeep": "Low"
    },
    {
        "key": "Slavery",
        "name": "Slavery",
        "civicOptionType": "Labor",
        "techPrereq": "BronzeWorking",
        "anarchyLength": 1,
        "upkeep": "Medium",
        "hurrys": {
            "Population": 1
        }
    },
    {
        "key": "Serfdom",
        "name": "Serfdom",
        "civicOptionType": "Labor",
        "techPrereq": "Feudalism",
        "anarchyLength": 1,
        "upkeep": "Low",
        "workerSpeedModifier": 50
    },
    {
        "key": "CasteSystem",
        "name": "Caste System",
        "civicOptionType": "Labor",
        "techPrereq": "CodeOfLaws",
        "anarchyLength": 1,
        "upkeep": "Medium",
        "specialistValids": {
            "Artist": 1,
            "Scientist": 1,
            "Merchant": 1
        },
        "improvementYieldChanges": [
            {
                "improvementType": "Workshop",
                "improvementYields": {
                    "production": 1
                }
            }
        ]
    },
    {
        "key": "Emancipation",
        "name": "Emancipation",
        "civicOptionType": "Labor",
        "techPrereq": "Democracy",
        "anarchyLength": 1,
        "upkeep": "Low",
        "improvementUpgradeRateModifier": 100,
        "civicPercentAnger": 400
    },
    {
        "key": "Decentralization",
        "name": "Decentralization",
        "civicOptionType": "Economy",
        "anarchyLength": 1,
        "upkeep": "Low"
    },
    {
        "key": "Mercantilism",
        "name": "Mercantilism",
        "civicOptionType": "Economy",
        "techPrereq": "Banking",
        "anarchyLength": 1,
        "upkeep": "Medium",
        "freeSpecialist": 1,
        "noForeignTrade": true,
        "noForeignCorporations": true
    },
    {
        "key": "FreeMarket",
        "name": "Free Market",
        "civicOptionType": "Economy",
        "techPrereq": "Economics",
        "anarchyLength": 1,
        "upkeep": "Medium",
        "corporationMaintenanceModifier": -25,
        "tradeRoutes": 1
    },
    {
        "key": "StateProperty",
        "name": "State Property",
        "civicOptionType": "Economy",
        "techPrereq": "Communism",
        "anarchyLength": 1,
        "upkeep": "Low",
        "distanceMaintenanceModifier": -100,
        "noCorporations": true,
        "yieldModifiers": {
            "production": 10
        },
        "improvementYieldChanges": [
            {
                "improvementType": "Workshop",
                "improvementYields": {
                    "food": 1
                }
            },
            {
                "improvementType": "Watermill",
                "improvementYields": {
                    "food": 1
                }
            }
        ]
    },
    {
        "key": "Environmentalism",
        "name": "Environmentalism",
        "civicOptionType": "Economy",
        "techPrereq": "Medicine",
        "anarchyLength": 1,
        "upkeep": "Medium",
        "corporationMaintenanceModifier": 25,
        "extraHealth": 6,
        "buildingHealthChanges": {
            "PublicTransportation": 2
        },
        "improvementYieldChanges": [
            {
                "improvementType": "ForestPreserve",
                "improvementYields": {
                    "commerce": 2
                }
            },
            {
                "improvementType": "Windmill",
                "improvementYields": {
                    "commerce": 2
                }
            }
        ]
    },
    {
        "key": "Paganism",
        "name": "Paganism",
        "civicOptionType": "Religion",
        "anarchyLength": 1,
        "upkeep": "Low",
        "stateReligion": true
    },
    {
        "key": "OrganizedReligion",
        "name": "Organized Religion",
        "civicOptionType": "Religion",
        "techPrereq": "Monotheism",
        "anarchyLength": 1,
        "upkeep": "High",
        "stateReligion": true,
        "stateReligionBuildingProductionModifier": 25,
        "specialBuildingNotRequireds": {
            "Monastery": 1
        }
    },
    {
        "key": "Theocracy",
        "name": "Theocracy",
        "civicOptionType": "Religion",
        "techPrereq": "Theology",
        "anarchyLength": 1,
        "upkeep": "Medium",
        "stateReligion": true,
        "noNonStateReligionSpread": true,
        "stateReligionFreeExperience": 2
    },
    {
        "key": "Pacifism",
        "name": "Pacifism",
        "civicOptionType": "Religion",
        "techPrereq": "Philosophy",
        "anarchyLength": 1,
        "stateReligionGreatPeopleRateModifier": 100,
        "goldPerMilitaryUnit": 1,
        "stateReligion": true
    },
    {
        "key": "FreeReligion",
        "name": "Free Religion",
        "civicOptionType": "Religion",
        "techPrereq": "Liberalism",
        "anarchyLength": 1,
        "upkeep": "Low",
        "nonStateReligionHappiness": 1,
        "commerceModifiers": {
            "research": 10
        }
    }
];
exports.default = exports.civics;
//# sourceMappingURL=civics.js.map