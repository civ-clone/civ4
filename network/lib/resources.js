"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isInReach = exports.resourcesOf = exports.amountsIn = void 0;
const resourceTable_1 = require("../../resources/resourceTable");
const corporations_1 = require("../../corporations/lib/corporations");
const network_1 = require("./network");
const buildings_1 = require("../../buildings/lib/buildings");
const byKey = new Map(resourceTable_1.resourceTable.map((known) => [known.entry.key, known]));
// What each of the network's groups has, which it makes anew whenever that changes.
const keysOf = new WeakMap();
const inGroup = (resources) => {
    var _a;
    const known = (_a = keysOf.get(resources)) !== null && _a !== void 0 ? _a : resourceTable_1.resourceTable
        .filter(({ resource }) => { var _a; return ((_a = resources.get(resource)) !== null && _a !== void 0 ? _a : 0) > 0; })
        .map(({ entry }) => entry.key);
    keysOf.set(resources, known);
    return known;
};
/** What `city` does without, whatever it's given: a National Park takes no Coal. */
const refusedIn = (city, game) => (0, buildings_1.workingIn)(city, game).map(({ entry }) => entry.noBonus);
/** How many of each resource `city` is brought, by its key. */
const broughtTo = (city, game) => {
    const { resources } = (0, network_1.networkOf)(game).groupOf(city), refused = refusedIn(city, game);
    return (key) => { var _a; return refused.includes(key) ? 0 : (_a = resources.get(byKey.get(key).resource)) !== null && _a !== void 0 ? _a : 0; };
};
/**
 * What the corporations in `city` make there out of what it's brought, by its key: as much of it as they've to make it of.
 *  Only once its player can trade in it, and while it's of use. None makes anything out of what another has made.
 */
const makesIn = (city, game) => {
    const made = new Map();
    (0, corporations_1.corporationsIn)(city, game).forEach((corporation) => {
        var _a;
        const { bonusProduced, prereqBonuses } = corporation;
        if (bonusProduced === undefined ||
            !(0, corporations_1.isLetIn)(city.player(), corporation, game)) {
            return;
        }
        const { obsoleteWith, tradedWith } = byKey.get(bonusProduced), research = game.playerResearch.getByPlayer(city.player()), amountOf = broughtTo(city, game);
        if ((tradedWith !== null && !research.completed(tradedWith)) ||
            (obsoleteWith !== null && research.completed(obsoleteWith))) {
            return;
        }
        made.set(bonusProduced, prereqBonuses.reduce((total, key) => total + amountOf(key), (_a = made.get(bonusProduced)) !== null && _a !== void 0 ? _a : 0));
    });
    return made;
};
/** How many of a resource `city` has the use of, by its key: what it's brought, and what its corporations make. */
const amountsIn = (city, game) => {
    const brought = broughtTo(city, game), made = makesIn(city, game), refused = refusedIn(city, game);
    return (key) => { var _a; return brought(key) + (refused.includes(key) ? 0 : (_a = made.get(key)) !== null && _a !== void 0 ? _a : 0); };
};
exports.amountsIn = amountsIn;
/** Every resource `city` has the use of, by its key. */
const resourcesOf = (city, game) => {
    const { resources } = (0, network_1.networkOf)(game).groupOf(city), refused = refusedIn(city, game);
    return new Set([
        ...inGroup(resources),
        ...[...makesIn(city, game)]
            .filter(([, amount]) => amount > 0)
            .map(([key]) => key),
    ].filter((key) => !refused.includes(key)));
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