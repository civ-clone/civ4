"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.chanceOfStopping = exports.mayStrike = exports.victimsAt = exports.blastTiles = exports.blastOf = exports.areAllowed = void 0;
const Projects_1 = require("../../projects/Projects");
const apart_1 = require("../../world/lib/apart");
const enemies_1 = require("../../diplomacy/lib/enemies");
const battle_1 = require("../../unit/lib/battle");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const seen_1 = require("@civ-clone/base-unit-seen/lib/seen");
const projectTable_1 = require("../../projects/projectTable");
const ProjectRegistry_1 = require("../../projects/ProjectRegistry");
const unitTable_1 = require("../../unit/unitTable");
/** Whether anybody has carried out the Manhattan Project: then everybody may make nuclear weapons, and shelter from them. */
const areAllowed = (game) => game.extension(ProjectRegistry_1.projectsDone).count(Projects_1.ManhattanProject) > 0;
exports.areAllowed = areAllowed;
/** How far about it `unit` lays waste, or nothing for one that isn't a nuclear weapon. */
const blastOf = (unit) => { var _a, _b; return (_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.nukeRange) !== null && _b !== void 0 ? _b : null; };
exports.blastOf = blastOf;
/** Every tile no more than `range` from `tile`, whichever way, and `tile` itself. */
const blastTiles = (tile, range) => {
    const tiles = new Set([tile]);
    for (let step = 0; step < range; step++) {
        [...tiles].forEach((each) => each.getNeighbours().forEach((other) => tiles.add(other)));
    }
    return [...tiles];
};
exports.blastTiles = blastTiles;
/** Everybody but `unit`'s player who has land, or soldiers that player knows of, where `unit` would lay waste over `tile`. */
const victimsAt = (unit, tile, game) => {
    var _a;
    const victims = new Set();
    (0, exports.blastTiles)(tile, (_a = (0, exports.blastOf)(unit)) !== null && _a !== void 0 ? _a : 0).forEach((each) => {
        const holder = (0, TileOwner_1.holderOf)(each);
        if (holder !== null) {
            victims.add(holder);
        }
        game.units
            .getByTile(each)
            .filter((other) => !other.destroyed() &&
            (0, battle_1.canDefend)(other) &&
            (0, seen_1.isSeenBy)(other, unit.player(), game.rules))
            .forEach((other) => victims.add(other.player()));
    });
    victims.delete(unit.player());
    return [...victims];
};
exports.victimsAt = victimsAt;
/** Whether `unit` can be sent at `tile` from where it is: not so near that it's caught in it, nor further than it goes. */
const isInReach = (unit, tile) => {
    var _a, _b;
    const blast = (0, exports.blastOf)(unit), { distance } = (0, apart_1.apart)(unit.tile(), tile), reach = (_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.airRange) !== null && _b !== void 0 ? _b : Infinity;
    return blast !== null && distance > blast && distance <= reach;
};
/**
 * Whether `unit` may be sent at `tile`, somewhere its player knows of: there's somebody there to be hit, and its player is
 *  at war with all of them. The original lets one be wasted on nobody, too.
 */
const mayStrike = (unit, tile, game) => {
    if (!isInReach(unit, tile) ||
        !game.playerWorlds.getByPlayer(unit.player()).includes(tile)) {
        return false;
    }
    const victims = (0, exports.victimsAt)(unit, tile, game);
    return (victims.length > 0 &&
        victims.every((victim) => (0, enemies_1.areEnemies)(unit.player(), victim, game)));
};
exports.mayStrike = mayStrike;
const defences = projectTable_1.projectTable.filter(({ entry }) => entry.nukeInterception !== undefined);
/** How likely one of `unit`'s is to be stopped by the best defence any of `victims` has, in percent. */
const chanceOfStopping = (unit, victims, game) => {
    var _a, _b;
    const done = game.extension(ProjectRegistry_1.projectsDone), best = Math.max(0, ...defences
        .filter(({ item }) => victims.some((victim) => done.count(item, victim) > 0))
        .map(({ entry }) => entry.nukeInterception));
    return Math.floor((best * (100 - ((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.evasionProbability) !== null && _b !== void 0 ? _b : 0))) / 100);
};
exports.chanceOfStopping = chanceOfStopping;
//# sourceMappingURL=weapons.js.map