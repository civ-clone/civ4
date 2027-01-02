"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isDangerous = exports.threatsTo = exports.DANGER_WITHIN = exports.knows = exports.sendsFounders = exports.hasFounders = exports.guardsOn = exports.isGuard = exports.GUARDS_TO_SETTLE = void 0;
const Fortifies_1 = require("@civ-clone/base-unit-trait-fortifies/Fortifies");
const FoundsCities_1 = require("@civ-clone/base-unit-trait-founds-cities/FoundsCities");
const Types_1 = require("../../unit/Types");
const Units_1 = require("../../unit/Units");
const enemies_1 = require("../../diplomacy/lib/enemies");
const seen_1 = require("@civ-clone/base-unit-seen/lib/seen");
const unitTable_1 = require("../../unit/unitTable");
/** How many guards a city has before it sends anybody away to found another: one to stay and one to go with them. */
exports.GUARDS_TO_SETTLE = 2;
/** Whether `unit` can hold a tile on land: those who explore are no match for anybody who'd come for it. */
const isGuard = (unit) => {
    var _a;
    return unit instanceof Types_1.Land &&
        unit.hasTrait(Fortifies_1.default) &&
        ((_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.combatType) !== 'Recon' &&
        unit.defence().value() > 0;
};
exports.isGuard = isGuard;
/** `player`'s guards on `tile`. */
const guardsOn = (tile, player, { units }) => units
    .getByTile(tile)
    .filter((unit) => !unit.destroyed() && unit.player() === player && (0, exports.isGuard)(unit));
exports.guardsOn = guardsOn;
/** Whether anybody of `player`'s on `tile` is there to found a city. */
const hasFounders = (tile, player, { units }) => units
    .getByTile(tile)
    .some((unit) => !unit.destroyed() &&
    unit.player() === player &&
    unit.hasTrait(FoundsCities_1.default));
exports.hasFounders = hasFounders;
/** Whether `city` has, or is getting ready, somebody who'll leave it to found another. */
const sendsFounders = (city, game) => {
    var _a;
    return (0, exports.hasFounders)(city.tile(), city.player(), game) ||
        ((_a = game.cityBuilds.getByCity(city).building()) === null || _a === void 0 ? void 0 : _a.item()) === Units_1.Settlers;
};
exports.sendsFounders = sendsFounders;
/** Whether `player` has ever seen `tile`. */
const knows = (player, tile, { playerWorlds }) => playerWorlds.getByPlayer(player).getByTile(tile) !== null;
exports.knows = knows;
/** How near an enemy is, in tiles, to be on somebody before they can get away. */
exports.DANGER_WITHIN = 2;
/** Whoever `player` can see near `tile` that could fall on it. */
const threatsTo = (tile, player, game) => tile
    .getSurroundingArea(exports.DANGER_WITHIN)
    .entries()
    .filter((near) => (0, exports.knows)(player, near, game))
    .flatMap((near) => game.units.getByTile(near))
    .filter((unit) => unit.player() !== player &&
    !unit.destroyed() &&
    unit instanceof Types_1.Land &&
    unit.attack().value() > 0 &&
    (0, enemies_1.areEnemies)(unit.player(), player, game) &&
    (0, seen_1.isSeenBy)(unit, player, game.rules));
exports.threatsTo = threatsTo;
/** Whether an enemy `player` knows of is near `tile`, with nobody there to hold it: no place to send anybody to work. */
const isDangerous = (tile, player, game) => (0, exports.guardsOn)(tile, player, game).length === 0 &&
    (0, exports.threatsTo)(tile, player, game).length > 0;
exports.isDangerous = isDangerous;
//# sourceMappingURL=guards.js.map