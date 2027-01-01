"use strict";
// Made by tools/make-tables.py from Beyond the Sword 3.19: change that, not this.
Object.defineProperty(exports, "__esModule", { value: true });
exports.routes = void 0;
exports.routes = [
    {
        "key": "Road",
        "name": "Road",
        "rank": 1,
        "movement": 30,
        "flatMovement": 30,
        "techMovementChanges": {
            "Engineering": -10
        }
    },
    {
        "key": "Railroad",
        "name": "Railroad",
        "rank": 2,
        "movement": 20,
        "flatMovement": 6,
        "prereqOrBonuses": [
            [
                "Coal"
            ],
            [
                "Oil"
            ]
        ]
    }
];
exports.default = exports.routes;
//# sourceMappingURL=routes.js.map