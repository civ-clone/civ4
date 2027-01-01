"use strict";
// Made by tools/make-tables.py from Beyond the Sword 3.19: change that, not this.
Object.defineProperty(exports, "__esModule", { value: true });
exports.corporations = void 0;
exports.corporations = [
    {
        "key": "CerealMills",
        "name": "Cereal Mills",
        "spreadFactor": 200,
        "spreadCost": 50,
        "maintenance": 100,
        "prereqBonuses": [
            "Wheat",
            "Corn",
            "Rice"
        ],
        "headquarterCommerces": {
            "gold": 4
        },
        "yieldsProduced": {
            "food": 75
        }
    },
    {
        "key": "SidsSushiCo",
        "name": "Sid's Sushi Co",
        "spreadFactor": 200,
        "spreadCost": 50,
        "maintenance": 100,
        "prereqBonuses": [
            "Crab",
            "Clam",
            "Fish",
            "Rice"
        ],
        "headquarterCommerces": {
            "gold": 4
        },
        "commercesProduced": {
            "culture": 200
        },
        "yieldsProduced": {
            "food": 50
        }
    },
    {
        "key": "StandardEthanol",
        "name": "Standard Ethanol",
        "spreadFactor": 200,
        "spreadCost": 50,
        "maintenance": 100,
        "prereqBonuses": [
            "Corn",
            "Sugar",
            "Rice"
        ],
        "headquarterCommerces": {
            "gold": 4
        },
        "bonusProduced": "Oil",
        "commercesProduced": {
            "research": 200
        }
    },
    {
        "key": "CreativeConstructions",
        "name": "Creative Constructions",
        "spreadFactor": 200,
        "spreadCost": 50,
        "maintenance": 100,
        "prereqBonuses": [
            "Iron",
            "Copper",
            "Marble",
            "Stone",
            "Aluminum"
        ],
        "headquarterCommerces": {
            "gold": 4
        },
        "commercesProduced": {
            "culture": 300
        },
        "yieldsProduced": {
            "production": 50
        }
    },
    {
        "key": "MiningInc",
        "name": "Mining Inc",
        "spreadFactor": 200,
        "spreadCost": 50,
        "maintenance": 100,
        "prereqBonuses": [
            "Coal",
            "Iron",
            "Copper",
            "Gold",
            "Silver"
        ],
        "headquarterCommerces": {
            "gold": 4
        },
        "yieldsProduced": {
            "production": 100
        }
    },
    {
        "key": "AluminumCo",
        "name": "Aluminum Co",
        "spreadFactor": 200,
        "spreadCost": 50,
        "maintenance": 100,
        "prereqBonuses": [
            "Coal"
        ],
        "headquarterCommerces": {
            "gold": 4
        },
        "bonusProduced": "Aluminum",
        "commercesProduced": {
            "research": 300
        }
    },
    {
        "key": "CivilizedJewelersInc",
        "name": "Civilized Jewelers Inc",
        "spreadFactor": 200,
        "spreadCost": 50,
        "maintenance": 100,
        "prereqBonuses": [
            "Gold",
            "Silver",
            "Gems"
        ],
        "headquarterCommerces": {
            "gold": 4
        },
        "commercesProduced": {
            "gold": 100,
            "culture": 400
        }
    }
];
exports.default = exports.corporations;
//# sourceMappingURL=corporations.js.map