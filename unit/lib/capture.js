"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.takeAll = exports.takesCities = exports.isUndefended = exports.aboard = exports.fights = void 0;
const Units_1 = require("../Units");
const enemies_1 = require("../../diplomacy/lib/enemies");
const battle_1 = require("./battle");
const territory_1 = require("./territory");
const barbarians_1 = require("./barbarians");
const guests_1 = require("./guests");
const seen_1 = require("@civ-clone/base-unit-seen/lib/seen");
const defines_1 = require("../../tables/defines");
const tire_1 = require("../../war-weariness/lib/tire");
const unitTable_1 = require("../unitTable");
/** Whether `unit` and `other` fight where they meet: nobody is at peace with a ship they can't tell the owner of. */
const fights = (unit, other, { interactions }) => unit.player() !== other.player() &&
    ((0, territory_1.hidesNationality)(unit) ||
        (0, territory_1.hidesNationality)(other) ||
        (0, enemies_1.areEnemies)(unit.player(), other.player(), { interactions }));
exports.fights = fights;
/** The others on `tile` that `unit`'s player knows of: nobody is stopped, or given away, by one they can't see. */
const othersOn = (tile, unit, { rules, units }) => units
    .getByTile(tile)
    .filter((other) => other.player() !== unit.player() &&
    !other.destroyed() &&
    (0, seen_1.isSeenBy)(other, unit.player(), rules));
/** Those found once a city is taken: its harbour is searched, unseen ships and all, and only a spy gets away. */
const foundIn = (tile, by, game) => game.cities.getByTile(tile) === null
    ? othersOn(tile, by, game)
    : game.units
        .getByTile(tile)
        .filter((other) => {
        var _a;
        return !other.destroyed() &&
            ((_a = (0, unitTable_1.unitEntry)(other)) === null || _a === void 0 ? void 0 : _a.invisible) !== true &&
            (0, exports.fights)(by, other, game);
    });
/** Who `ship` carries. */
const aboard = (ship, { transports }) => transports
    .getByTransport(ship)
    .map((manifest) => manifest.unit());
exports.aboard = aboard;
/** Whether nobody on `tile` stops `unit` from walking in: there are only its enemies, and none can defend itself. */
const isUndefended = (tile, unit, game) => othersOn(tile, unit, game).every((other) => (0, guests_1.isGuest)(other, game) || ((0, exports.fights)(unit, other, game) && !(0, battle_1.canDefend)(other)));
exports.isUndefended = isUndefended;
/** Whether `unit` ever takes a city: gunships don't, nor do beasts. */
const takesCities = (unit) => {
    const entry = (0, unitTable_1.unitEntry)(unit);
    return (entry === null || entry === void 0 ? void 0 : entry.noCapture) !== true && (entry === null || entry === void 0 ? void 0 : entry.animal) !== true;
};
exports.takesCities = takesCities;
/**
 * `by` has whoever on `tile` can't defend themselves: Settlers and Workers are put to work, and the rest are lost. So is
 *  everybody aboard a ship that's lost, soldiers too.
 */
const takeAll = (by, tile, game) => {
    const player = by.player(), hauls = new Map(), keeps = (0, exports.takesCities)(by) && !(0, barbarians_1.isBarbarianUnit)(by), lost = foundIn(tile, by, game)
        // Whoever is aboard goes the way of their ship.
        .filter((other) => !(0, battle_1.canDefend)(other) && !game.transports.hasUnit(other)), isCaptured = (other) => { var _a; return keeps && ((_a = (0, unitTable_1.unitEntry)(other)) === null || _a === void 0 ? void 0 : _a.capture) === 'Worker'; };
    // All told of first, as losing one can be the end of their player, and of all the rest with them.
    lost.forEach((other) => {
        var _a;
        const from = other.player(), haul = (_a = hauls.get(from)) !== null && _a !== void 0 ? _a : { from, captured: [], destroyed: [] };
        (isCaptured(other) ? haul.captured : haul.destroyed).push(other.sourceClass().name);
        haul.destroyed.push(...(0, exports.aboard)(other, game)
            // Nobody knew of a spy.
            .filter((unit) => { var _a; return ((_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.invisible) !== true; })
            .map((unit) => unit.sourceClass().name));
        hauls.set(from, haul);
        if (!(0, territory_1.hidesNationality)(by) && !(0, territory_1.hidesNationality)(other)) {
            (0, tire_1.tire)(from, player, tile, defines_1.defines.WW_UNIT_CAPTURED, game);
            (0, tire_1.tire)(player, from, tile, defines_1.defines.WW_CAPTURED_UNIT, game);
        }
    });
    lost.forEach((other) => {
        if (!other.destroyed()) {
            other.destroy(player);
        }
        if (isCaptured(other)) {
            new Units_1.Workers(null, player, tile, game.rules).moves().set(0);
        }
    });
    hauls.forEach((haul) => {
        game.engine.emit('units:captured', by, haul, tile);
    });
};
exports.takeAll = takeAll;
//# sourceMappingURL=capture.js.map