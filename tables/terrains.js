"use strict";
// Made by tools/make-tables.py from Beyond the Sword 3.19: change that, not this.
Object.defineProperty(exports, "__esModule", { value: true });
exports.terrains = void 0;
exports.terrains = [
    {
        "key": "Grassland",
        "name": "Grassland",
        "yields": {
            "food": 2
        },
        "riverYieldChange": {
            "commerce": 1
        },
        "found": true,
        "movement": 1,
        "seeFrom": 1,
        "seeThrough": 1
    },
    {
        "key": "Plains",
        "name": "Plains",
        "yields": {
            "food": 1,
            "production": 1
        },
        "riverYieldChange": {
            "commerce": 1
        },
        "found": true,
        "movement": 1,
        "seeFrom": 1,
        "seeThrough": 1
    },
    {
        "key": "Desert",
        "name": "Desert",
        "riverYieldChange": {
            "commerce": 1
        },
        "found": true,
        "movement": 1,
        "seeFrom": 1,
        "seeThrough": 1,
        "buildModifier": 25
    },
    {
        "key": "Tundra",
        "name": "Tundra",
        "yields": {
            "food": 1
        },
        "riverYieldChange": {
            "commerce": 1
        },
        "found": true,
        "movement": 1,
        "seeFrom": 1,
        "seeThrough": 1,
        "buildModifier": 25
    },
    {
        "key": "Ice",
        "name": "Ice",
        "found": true,
        "movement": 1,
        "seeFrom": 1,
        "seeThrough": 1,
        "buildModifier": 50
    },
    {
        "key": "Coast",
        "name": "Coast",
        "yields": {
            "food": 1,
            "commerce": 2
        },
        "water": true,
        "movement": 1,
        "defense": 10
    },
    {
        "key": "Ocean",
        "name": "Ocean",
        "yields": {
            "food": 1,
            "commerce": 1
        },
        "water": true,
        "movement": 1
    },
    {
        "key": "Peak",
        "name": "Peak",
        "water": true,
        "movement": 1,
        "graphicalOnly": true
    },
    {
        "key": "Hill",
        "name": "Hill",
        "water": true,
        "movement": 1,
        "graphicalOnly": true
    }
];
exports.default = exports.terrains;
//# sourceMappingURL=terrains.js.map