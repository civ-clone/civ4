"use strict";
// Made by tools/make-tables.py from Beyond the Sword 3.19: change that, not this.
Object.defineProperty(exports, "__esModule", { value: true });
exports.specialBuildings = void 0;
exports.specialBuildings = [
    {
        key: 'BombShelter',
        name: 'Bomb Shelter',
    },
    {
        key: 'Temple',
        name: 'Temple',
        techPrereq: 'Priesthood',
        valid: true,
        productionTraits: {
            Spiritual: 100,
        },
    },
    {
        key: 'Cathedral',
        name: 'Cathedral',
        techPrereq: 'Music',
        valid: true,
    },
    {
        key: 'Monastery',
        name: 'Monastery',
        obsoleteTech: 'ScientificMethod',
        techPrereq: 'Meditation',
        valid: true,
    },
];
exports.default = exports.specialBuildings;
//# sourceMappingURL=specialBuildings.js.map