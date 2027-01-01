"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isInReach = exports.resourcesOf = void 0;
const resourceTable_1 = require("../../resources/resourceTable");
const network_1 = require("./network");
const buildings_1 = require("../../buildings/lib/buildings");
/** Every resource `city` has the use of, by its key. A National Park does without Coal. */
const resourcesOf = (city, game) => {
    const { resources } = (0, network_1.networkOf)(game).groupOf(city), refused = (0, buildings_1.workingIn)(city, game).map(({ entry }) => entry.noBonus);
    return new Set(resourceTable_1.resourceTable
        .filter(({ entry, resource }) => { var _a; return ((_a = resources.get(resource)) !== null && _a !== void 0 ? _a : 0) > 0 && !refused.includes(entry.key); })
        .map(({ entry }) => entry.key));
};
exports.resourcesOf = resourcesOf;
/** Whether `player` has `key` beside `tile`, or on it, to build a route there with. */
const isInReach = (key, tile, player, game) => {
    const { resource } = resourceTable_1.resourceTable.find(({ entry }) => entry.key === key);
    return tile
        .getNeighbours()
        .some((beside) => {
        var _a, _b;
        return ((_b = (_a = (0, network_1.networkOf)(game).groupAt(player, beside)) === null || _a === void 0 ? void 0 : _a.resources.get(resource)) !== null && _b !== void 0 ? _b : 0) > 0;
    });
};
exports.isInReach = isInReach;
exports.default = exports.resourcesOf;
//# sourceMappingURL=resources.js.map