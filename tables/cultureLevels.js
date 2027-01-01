"use strict";
// Made by tools/make-tables.py from Beyond the Sword 3.19: change that, not this.
Object.defineProperty(exports, "__esModule", { value: true });
exports.cultureLevels = void 0;
exports.cultureLevels = [
    {
        "key": "None",
        "name": "None"
    },
    {
        "key": "Poor",
        "name": "Poor"
    },
    {
        "key": "Fledgling",
        "name": "Fledgling",
        "cityDefenseModifier": 20,
        "speedThresholds": {
            "Marathon": 30,
            "Epic": 15,
            "Normal": 10,
            "Quick": 5
        }
    },
    {
        "key": "Developing",
        "name": "Developing",
        "cityDefenseModifier": 40,
        "speedThresholds": {
            "Marathon": 300,
            "Epic": 150,
            "Normal": 100,
            "Quick": 50
        }
    },
    {
        "key": "Refined",
        "name": "Refined",
        "cityDefenseModifier": 60,
        "speedThresholds": {
            "Marathon": 1500,
            "Epic": 750,
            "Normal": 500,
            "Quick": 250
        }
    },
    {
        "key": "Influential",
        "name": "Influential",
        "cityDefenseModifier": 80,
        "speedThresholds": {
            "Marathon": 15000,
            "Epic": 7500,
            "Normal": 5000,
            "Quick": 2500
        }
    },
    {
        "key": "Legendary",
        "name": "Legendary",
        "cityDefenseModifier": 100,
        "speedThresholds": {
            "Marathon": 150000,
            "Epic": 75000,
            "Normal": 50000,
            "Quick": 25000
        }
    }
];
exports.default = exports.cultureLevels;
//# sourceMappingURL=cultureLevels.js.map