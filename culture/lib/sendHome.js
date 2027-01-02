"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendHome = exports.turnOut = exports.sendOff = void 0;
const UnitImprovements_1 = require("@civ-clone/library-unit/UnitImprovements");
const Types_1 = require("../../unit/Types");
const apart_1 = require("../../world/lib/apart");
const enemies_1 = require("../../diplomacy/lib/enemies");
const isByWater_1 = require("../../world/lib/isByWater");
const guests_1 = require("../../unit/lib/guests");
const territory_1 = require("../../unit/lib/territory");
const withdraw_1 = require("@civ-clone/base-territory/withdraw");
/** Puts `units` off the land they're on, and returns those there was somewhere for. */
const sendOff = (units, game) => (0, withdraw_1.withdrawal)(game, {
    distance: (from, to) => (0, apart_1.apart)(from, to).distance,
    isByLand: (unit) => unit instanceof Types_1.Land,
    isByAir: (unit) => unit instanceof Types_1.Air,
    // Nobody knows of a spy, so none keeps anybody off.
    mayShare: (_, other) => (0, guests_1.isUnseen)(other),
    // Nobody is sent to open a village.
    isSafe: (_, tile) => game.goodyHuts.getByTile(tile) === null,
    isPort: (city) => (0, isByWater_1.isByWater)(city.tile()),
    leaving: (unit) => game.unitImprovements
        .getByUnit(unit)
        .filter((improvement) => improvement instanceof UnitImprovements_1.Fortified)
        .forEach((improvement) => game.unitImprovements.unregister(improvement)),
}).withdraw(units);
exports.sendOff = sendOff;
/** The same of whoever is in a city that's somebody else's now, who can't stay: those there's nowhere for are lost. */
const turnOut = (units, game) => {
    // Nobody knows of a spy, to turn them out.
    const found = units.filter((unit) => !(0, guests_1.isUnseen)(unit)), from = new Map(found.map((unit) => [unit, unit.tile()]));
    (0, exports.sendOff)(found, game);
    found
        .filter((unit) => !unit.destroyed() &&
        unit.tile() === from.get(unit) &&
        !game.transports.hasUnit(unit))
        .forEach((unit) => unit.destroy());
};
exports.turnOut = turnOut;
/** Whoever finds themselves on the land of somebody they're at peace with, who hasn't let them in, goes from it. So do an enemy's guests from their city. */
const sendHome = (game) => {
    const leaving = new Map();
    game.units
        .filter((unit) => !unit.destroyed() && !game.transports.hasUnit(unit))
        .forEach((unit) => {
        var _a, _b;
        const city = game.cities.getByTile(unit.tile()), holder = city !== null &&
            (0, guests_1.isGuest)(unit, game) &&
            !(0, guests_1.isUnseen)(unit) &&
            (0, enemies_1.areEnemies)(unit.player(), city.player(), game)
            ? city.player()
            : (0, territory_1.landPartnerOn)(unit, unit.tile(), game);
        if (holder === null) {
            return;
        }
        const theirs = (_a = leaving.get(unit.player())) !== null && _a !== void 0 ? _a : new Map();
        theirs.set(holder, [...((_b = theirs.get(holder)) !== null && _b !== void 0 ? _b : []), unit]);
        leaving.set(unit.player(), theirs);
    });
    leaving.forEach((from, player) => from.forEach((units, holder) => {
        const gone = (0, exports.sendOff)(units, game);
        if (gone.length > 0) {
            game.engine.emit('units:withdrawn', player, holder, gone);
        }
    }));
};
exports.sendHome = sendHome;
exports.default = exports.sendHome;
//# sourceMappingURL=sendHome.js.map