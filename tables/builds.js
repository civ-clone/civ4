"use strict";
// Made by tools/make-tables.py from Beyond the Sword 3.19: change that, not this.
Object.defineProperty(exports, "__esModule", { value: true });
exports.builds = void 0;
exports.builds = [
    {
        "key": "Road",
        "name": "Road",
        "prereqTech": "TheWheel",
        "time": 200,
        "routeType": "Road"
    },
    {
        "key": "Railroad",
        "name": "Railroad",
        "prereqTech": "Railroad",
        "time": 300,
        "routeType": "Railroad"
    },
    {
        "key": "Farm",
        "name": "Farm",
        "prereqTech": "Agriculture",
        "time": 500,
        "improvementType": "Farm",
        "featureStructs": [
            {
                "featureType": "Jungle",
                "prereqTech": "IronWorking",
                "time": 400,
                "remove": true
            },
            {
                "featureType": "Forest",
                "prereqTech": "BronzeWorking",
                "time": 300,
                "production": 30,
                "remove": true
            }
        ]
    },
    {
        "key": "FishingBoats",
        "name": "Fishing Boats",
        "prereqTech": "Fishing",
        "kill": true,
        "improvementType": "FishingBoats"
    },
    {
        "key": "WhalingBoats",
        "name": "Whaling Boats",
        "prereqTech": "Optics",
        "kill": true,
        "improvementType": "WhalingBoats"
    },
    {
        "key": "Mine",
        "name": "Mine",
        "prereqTech": "Mining",
        "time": 400,
        "improvementType": "Mine",
        "featureStructs": [
            {
                "featureType": "Jungle",
                "prereqTech": "IronWorking",
                "time": 400,
                "remove": true
            },
            {
                "featureType": "Forest",
                "prereqTech": "BronzeWorking",
                "time": 300,
                "production": 30,
                "remove": true
            }
        ]
    },
    {
        "key": "Workshop",
        "name": "Workshop",
        "prereqTech": "MetalCasting",
        "time": 600,
        "improvementType": "Workshop",
        "featureStructs": [
            {
                "featureType": "Jungle",
                "prereqTech": "IronWorking",
                "time": 400,
                "remove": true
            },
            {
                "featureType": "Forest",
                "prereqTech": "BronzeWorking",
                "time": 300,
                "production": 30,
                "remove": true
            }
        ]
    },
    {
        "key": "Lumbermill",
        "name": "Lumbermill",
        "prereqTech": "ReplaceableParts",
        "time": 800,
        "improvementType": "Lumbermill"
    },
    {
        "key": "Windmill",
        "name": "Windmill",
        "prereqTech": "Machinery",
        "time": 500,
        "improvementType": "Windmill",
        "featureStructs": [
            {
                "featureType": "Jungle",
                "prereqTech": "IronWorking",
                "time": 400,
                "remove": true
            },
            {
                "featureType": "Forest",
                "prereqTech": "BronzeWorking",
                "time": 300,
                "production": 30,
                "remove": true
            }
        ]
    },
    {
        "key": "Watermill",
        "name": "Watermill",
        "prereqTech": "Machinery",
        "time": 800,
        "improvementType": "Watermill",
        "featureStructs": [
            {
                "featureType": "Jungle",
                "prereqTech": "IronWorking",
                "time": 400,
                "remove": true
            },
            {
                "featureType": "Forest",
                "prereqTech": "BronzeWorking",
                "time": 300,
                "production": 30,
                "remove": true
            }
        ]
    },
    {
        "key": "Plantation",
        "name": "Plantation",
        "prereqTech": "Calendar",
        "time": 500,
        "improvementType": "Plantation",
        "featureStructs": [
            {
                "featureType": "Jungle",
                "prereqTech": "IronWorking",
                "time": 400,
                "remove": true
            },
            {
                "featureType": "Forest",
                "prereqTech": "BronzeWorking",
                "time": 300,
                "production": 30,
                "remove": true
            }
        ]
    },
    {
        "key": "Quarry",
        "name": "Quarry",
        "prereqTech": "Masonry",
        "time": 600,
        "improvementType": "Quarry",
        "featureStructs": [
            {
                "featureType": "Jungle",
                "prereqTech": "IronWorking",
                "time": 400,
                "remove": true
            },
            {
                "featureType": "Forest",
                "prereqTech": "BronzeWorking",
                "time": 300,
                "production": 30,
                "remove": true
            }
        ]
    },
    {
        "key": "Pasture",
        "name": "Pasture",
        "prereqTech": "AnimalHusbandry",
        "time": 400,
        "improvementType": "Pasture",
        "featureStructs": [
            {
                "featureType": "Jungle",
                "prereqTech": "IronWorking",
                "time": 400,
                "remove": true
            },
            {
                "featureType": "Forest",
                "prereqTech": "BronzeWorking",
                "time": 300,
                "production": 30,
                "remove": true
            }
        ]
    },
    {
        "key": "Camp",
        "name": "Camp",
        "prereqTech": "Hunting",
        "time": 400,
        "improvementType": "Camp"
    },
    {
        "key": "Well",
        "name": "Well",
        "prereqTech": "Combustion",
        "time": 1000,
        "improvementType": "Well",
        "featureStructs": [
            {
                "featureType": "Jungle",
                "prereqTech": "IronWorking",
                "time": 400,
                "remove": true
            },
            {
                "featureType": "Forest",
                "prereqTech": "BronzeWorking",
                "time": 300,
                "production": 30,
                "remove": true
            }
        ]
    },
    {
        "key": "OffshorePlatform",
        "name": "Offshore Platform",
        "prereqTech": "Plastics",
        "kill": true,
        "improvementType": "OffshorePlatform"
    },
    {
        "key": "Winery",
        "name": "Winery",
        "prereqTech": "Monarchy",
        "time": 500,
        "improvementType": "Winery",
        "featureStructs": [
            {
                "featureType": "Jungle",
                "prereqTech": "IronWorking",
                "time": 400,
                "remove": true
            },
            {
                "featureType": "Forest",
                "prereqTech": "BronzeWorking",
                "time": 300,
                "production": 30,
                "remove": true
            }
        ]
    },
    {
        "key": "Cottage",
        "name": "Cottage",
        "prereqTech": "Pottery",
        "time": 400,
        "improvementType": "Cottage",
        "featureStructs": [
            {
                "featureType": "Jungle",
                "prereqTech": "IronWorking",
                "time": 400,
                "remove": true
            },
            {
                "featureType": "Forest",
                "prereqTech": "BronzeWorking",
                "time": 300,
                "production": 30,
                "remove": true
            }
        ]
    },
    {
        "key": "Fort",
        "name": "Fort",
        "prereqTech": "Mathematics",
        "time": 1000,
        "improvementType": "Fort"
    },
    {
        "key": "RemoveJungle",
        "name": "Remove Jungle",
        "featureStructs": [
            {
                "featureType": "Jungle",
                "prereqTech": "IronWorking",
                "time": 400,
                "remove": true
            }
        ]
    },
    {
        "key": "RemoveForest",
        "name": "Remove Forest",
        "featureStructs": [
            {
                "featureType": "Forest",
                "prereqTech": "BronzeWorking",
                "time": 300,
                "production": 30,
                "remove": true
            }
        ]
    },
    {
        "key": "ScrubFallout",
        "name": "Scrub Fallout",
        "featureStructs": [
            {
                "featureType": "Fallout",
                "prereqTech": "Ecology",
                "time": 600,
                "remove": true
            }
        ]
    },
    {
        "key": "ForestPreserve",
        "name": "Forest Preserve",
        "prereqTech": "ScientificMethod",
        "time": 800,
        "improvementType": "ForestPreserve"
    }
];
exports.default = exports.builds;
//# sourceMappingURL=builds.js.map