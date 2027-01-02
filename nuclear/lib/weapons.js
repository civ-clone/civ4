"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.chanceOfStopping = exports.defenceOf = exports.strikeTargets = exports.mayStrike = exports.isAtWarWith = exports.victimsAt = exports.blastTiles = exports.blastOf = exports.areKnown = void 0;
const Projects_1 = require("../../projects/Projects");
const apart_1 = require("../../world/lib/apart");
const enemies_1 = require("../../diplomacy/lib/enemies");
const hasMet_1 = require("../../diplomacy/lib/hasMet");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const seen_1 = require("@civ-clone/base-unit-seen/lib/seen");
const projectTable_1 = require("../../projects/projectTable");
const ProjectRegistry_1 = require("../../projects/ProjectRegistry");
const unitTable_1 = require("../../unit/unitTable");
/** Whether anybody has carried out the Manhattan Project: then everybody may make nuclear weapons, and shelter from them. */
const areKnown = (game) => game.extension(ProjectRegistry_1.projectsDone).count(Projects_1.ManhattanProject) > 0;
exports.areKnown = areKnown;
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
/** Everybody but `unit`'s player who has land, or anybody that player can see, on `tiles`. */
const victimsOn = (unit, tiles, game) => {
    const victims = new Set();
    tiles.forEach((tile) => {
        const holder = (0, TileOwner_1.holderOf)(tile);
        if (holder !== null) {
            victims.add(holder);
        }
        game.units
            .getByTile(tile)
            .filter((other) => !other.destroyed() && (0, seen_1.isSeenBy)(other, unit.player(), game.rules))
            .forEach((other) => victims.add(other.player()));
    });
    victims.delete(unit.player());
    return [...victims];
};
/** Everybody else who has land or units where `unit` lays waste over `tile`. */
const victimsAt = (unit, tile, game) => { var _a; return victimsOn(unit, (0, exports.blastTiles)(tile, (_a = (0, exports.blastOf)(unit)) !== null && _a !== void 0 ? _a : 0), game); };
exports.victimsAt = victimsAt;
/** Whether `player` is at war with `other`: not only with no peace between them, as there is with somebody unmet. */
const isAtWarWith = (player, other, game) => (0, isBarbarian_1.default)(other) ||
    (0, isBarbarian_1.default)(player) ||
    ((0, hasMet_1.hasMet)(player, other, game) && (0, enemies_1.areEnemies)(player, other, game));
exports.isAtWarWith = isAtWarWith;
/** Whether `unit` can be sent at `tile` from where it is: not so near that it's caught in it, nor further than it goes. */
const isInReach = (unit, blast, tile) => {
    var _a, _b;
    const { distance } = (0, apart_1.apart)(unit.tile(), tile), reach = (_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.airRange) !== null && _b !== void 0 ? _b : Infinity;
    return distance > blast && distance <= reach;
};
/**
 * Whether `unit` may be sent at `tile`, somewhere its player knows of: there's somebody there to be hit, and its player is
 *  at war with all of them. It goes by what they know of: who's on a tile nearby they've never seen isn't given away. The
 *  original lets one be wasted on nobody, too.
 */
const mayStrike = (unit, tile, game) => {
    const blast = (0, exports.blastOf)(unit);
    if (blast === null || !isInReach(unit, blast, tile)) {
        return false;
    }
    const player = unit.player(), known = game.playerWorlds.getByPlayer(player);
    if (!known.includes(tile)) {
        return false;
    }
    const victims = victimsOn(unit, (0, exports.blastTiles)(tile, blast).filter((each) => known.includes(each)), game);
    return (victims.length > 0 &&
        victims.every((victim) => (0, exports.isAtWarWith)(player, victim, game)));
};
exports.mayStrike = mayStrike;
/** Everywhere `unit` may be sent now. */
const strikeTargets = (unit, game) => {
    const blast = (0, exports.blastOf)(unit), player = unit.player();
    if (blast === null) {
        return [];
    }
    // Only about what somebody they're at war with has: there's nothing to be had of asking about the rest of the world.
    const about = new Set();
    game.players
        .entries()
        .filter((other) => other !== player && (0, exports.isAtWarWith)(player, other, game))
        .forEach((other) => [
        ...game.cities
            .getByPlayer(other)
            .flatMap((city) => { var _a; return (_a = (0, TileOwner_1.heldBy)(city)) !== null && _a !== void 0 ? _a : [city.tile()]; }),
        ...game.units.getByPlayer(other).map((each) => each.tile()),
    ].forEach((tile) => (0, exports.blastTiles)(tile, blast).forEach((each) => about.add(each))));
    return [...about].filter((tile) => (0, exports.mayStrike)(unit, tile, game));
};
exports.strikeTargets = strikeTargets;
const defences = projectTable_1.projectTable.filter(({ entry }) => entry.nukeInterception !== undefined);
/** How many nuclear weapons in a hundred the best defence any of `victims` has would stop, if none of them got past it. */
const defenceOf = (victims, game) => {
    const done = game.extension(ProjectRegistry_1.projectsDone);
    return Math.max(0, ...defences
        .filter(({ item }) => victims.some((victim) => done.count(item, victim) > 0))
        .map(({ entry }) => entry.nukeInterception));
};
exports.defenceOf = defenceOf;
/** How likely one of `unit`'s is to be stopped by the best defence any of `victims` has, in percent. */
const chanceOfStopping = (unit, victims, game) => {
    var _a, _b;
    return Math.floor(((0, exports.defenceOf)(victims, game) *
        (100 - ((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.evasionProbability) !== null && _b !== void 0 ? _b : 0))) /
        100);
};
exports.chanceOfStopping = chanceOfStopping;
//# sourceMappingURL=weapons.js.map