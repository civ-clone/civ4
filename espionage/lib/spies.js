"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.infiltrate = exports.infiltrationOf = exports.carryOut = exports.offersFor = exports.lieLow = exports.isCaught = exports.chanceOfCapture = exports.riskOf = exports.hostOf = exports.isSpy = void 0;
const Stowed_1 = require("@civ-clone/base-unit-action-embark/Busy/Stowed");
const missions_1 = require("./missions");
const points_1 = require("./points");
const Buildings_1 = require("../../buildings/Buildings");
const enemies_1 = require("../../diplomacy/lib/enemies");
const capitalChanged_1 = require("@civ-clone/base-city-improvement-rules/lib/capitalChanged");
const defines_1 = require("../../tables/defines");
const Dossier_1 = require("../Dossier");
const points_2 = require("./points");
const cost_1 = require("./cost");
const borders_1 = require("../../diplomacy/lib/borders");
const hasMet_1 = require("../../diplomacy/lib/hasMet");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const base_attitude_1 = require("@civ-clone/base-attitude");
const stillness_1 = require("../../unit/lib/stillness");
const unitTable_1 = require("../../unit/unitTable");
const isSpy = (unit) => { var _a; return ((_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.spy) === true; };
exports.isSpy = isSpy;
/** Whose land `unit` is on, if they're somebody to spy on. */
const hostOf = (unit, game) => {
    var _a, _b;
    const holder = (_b = (_a = game.cities.getByTile(unit.tile())) === null || _a === void 0 ? void 0 : _a.player()) !== null && _b !== void 0 ? _b : (0, TileOwner_1.holderOf)(unit.tile());
    return holder === null ||
        holder === unit.player() ||
        (0, isBarbarian_1.default)(holder) ||
        !(0, hasMet_1.hasMet)(unit.player(), holder, game)
        ? null
        : holder;
};
exports.hostOf = hostOf;
/** Whether `on` has somebody, or something, to catch spies with where `spy` is. */
const isGuarded = (spy, on, game) => {
    const city = game.cities.getByTile(spy.tile());
    return ((city !== null && city.player() === on && (0, cost_1.guardOf)(city, game) > 0) ||
        game.units
            .getByTile(spy.tile())
            .some((unit) => {
            var _a;
            return unit.player() === on &&
                !unit.destroyed() &&
                ((_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.counterSpy) === true;
        }));
};
/** In percent, how likely `spy` is to be caught by `on`, before what it's doing is taken into account. */
const riskOf = (spy, on, game) => {
    const ours = (0, points_1.pointsEver)(spy.player(), game), theirs = (0, points_1.pointsEver)(on, game), isCrowded = game.units
        .getByTile(spy.tile())
        .filter((unit) => unit.player() === spy.player() && (0, exports.isSpy)(unit))
        .length > 1;
    return Math.min(100, Math.floor((defines_1.defines.ESPIONAGE_INTERCEPT_SPENDING_MAX * theirs) /
        Math.max(1, theirs + ours)) +
        (isGuarded(spy, on, game) ? defines_1.defines.ESPIONAGE_INTERCEPT_COUNTERSPY : 0) +
        ((0, points_1.isWatchingFor)(on, spy.player(), game)
            ? defines_1.defines.ESPIONAGE_INTERCEPT_COUNTERESPIONAGE_MISSION
            : 0) +
        (isCrowded || (0, stillness_1.turnsStill)(spy, game) === 0
            ? defines_1.defines.ESPIONAGE_INTERCEPT_RECENT_MISSION
            : 0));
};
exports.riskOf = riskOf;
/** In percent, how likely it is once `modifier` percent more of it is allowed for. */
const chanceOfCapture = (spy, on, modifier, game) => Math.min(100, Math.max(0, ((0, exports.riskOf)(spy, on, game) * (100 + modifier)) / 100));
exports.chanceOfCapture = chanceOfCapture;
/**
 * `on` may catch `spy`, who's lost if they do, and may be made to say who sent them. Says whether they did.
 *
 * `spy:caught` says who sent them whether or not they gave it away, as their own player's to know: whoever tells `on` of it
 *  has to go by `isNamed`.
 */
const isCaught = (spy, on, modifier, game, mission = null) => {
    if (game.rng() * 100 >= (0, exports.chanceOfCapture)(spy, on, modifier, game)) {
        return false;
    }
    const player = spy.player(), tile = spy.tile(), isNamed = game.rng() * 100 < defines_1.defines.ESPIONAGE_SPY_REVEAL_IDENTITY_PERCENT;
    // Nobody at war is surprised by it.
    if (isNamed && !(0, enemies_1.areEnemies)(player, on, game)) {
        (0, base_attitude_1.remember)(game, on, player, 'SpyCaught', 1);
    }
    spy.destroy(on);
    game.engine.emit('spy:caught', player, on, tile, isNamed, mission);
    return true;
};
exports.isCaught = isCaught;
/** Each turn a spy spends on somebody's land they may be found: less likely where they're let in. */
const lieLow = (spy, game) => {
    const on = (0, exports.hostOf)(spy, game);
    if (on === null || spy.destroyed() || game.transports.hasUnit(spy)) {
        return;
    }
    (0, exports.isCaught)(spy, on, (0, borders_1.haveOpenBorders)(spy.player(), on, game)
        ? defines_1.defines.ESPIONAGE_SPY_NO_INTRUDE_INTERCEPT_MOD
        : defines_1.defines.ESPIONAGE_SPY_INTERCEPT_MOD, game);
};
exports.lieLow = lieLow;
/** What `spy` could do now: nothing in a turn they've moved in. */
const offersFor = (spy, game) => {
    const on = (0, exports.isSpy)(spy) && !spy.destroyed() ? (0, exports.hostOf)(spy, game) : null;
    return on === null || spy.moves().value() < spy.movement().value()
        ? []
        : (0, missions_1.missionsFor)(spy, on, game);
};
exports.offersFor = offersFor;
/**
 * `spy` carries out `mission`, on `target` where there's more than one thing to, if they aren't caught before, which
 *  leaves what it'd cost unspent. They may be caught after, too, or else are back in their capital. Says whether it was done.
 *
 * `spy:mission` says whose doing it was, which whoever it was done to is never to be told: only `spy:caught` may.
 */
const carryOut = (spy, mission, target, game) => {
    var _a;
    const offer = (0, exports.offersFor)(spy, game).find((each) => each.mission === mission && each.target === target), on = (0, exports.hostOf)(spy, game);
    if (offer === undefined || on === null) {
        return false;
    }
    const known = (0, missions_1.missionCalled)(mission), player = spy.player(), tile = spy.tile(), city = game.cities.getByTile(tile);
    if ((0, exports.isCaught)(spy, on, (_a = known.entry.difficultyMod) !== null && _a !== void 0 ? _a : 0, game, mission)) {
        return false;
    }
    known.carryOut({ city, game, on, player, tile }, target);
    game.extension(Dossier_1.dossiers).open(player, on).spend(offer.cost);
    game.engine.emit('spy:mission', player, on, tile, mission, target);
    if (!(0, exports.isCaught)(spy, on, defines_1.defines.ESPIONAGE_SPY_MISSION_ESCAPE_MOD, game, mission)) {
        const home = (0, capitalChanged_1.capitalOf)(player, Buildings_1.Palace, game.cityImprovements);
        if (home !== null) {
            // They may have been aboard a ship, as whoever is after Fishing Boats is.
            if (game.transports.hasUnit(spy)) {
                game.transports.getByUnit(spy).transport().unload(spy);
            }
            // It's for whoever takes them off a ship to have them free to move again.
            if (spy.busy() instanceof Stowed_1.default) {
                spy.setBusy();
            }
            spy.setTile(home.tile());
        }
        spy.moves().set(0);
        spy.setActive(false);
        (0, stillness_1.stillSince)(spy, game.turn.value() + 1, game);
    }
    return true;
};
exports.carryOut = carryOut;
/** The points a Great Spy is worth against whoever's city they're in, for which they're used up. */
const infiltrationOf = (unit, game) => {
    var _a, _b;
    const city = game.cities.getByTile(unit.tile());
    return city === null || (0, exports.hostOf)(unit, game) !== city.player()
        ? 0
        : (_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.espionagePoints) !== null && _b !== void 0 ? _b : 0;
};
exports.infiltrationOf = infiltrationOf;
const infiltrate = (unit, game) => {
    const points = (0, exports.infiltrationOf)(unit, game);
    if (points === 0 || unit.destroyed()) {
        return false;
    }
    const on = (0, exports.hostOf)(unit, game), player = unit.player(), tile = unit.tile();
    (0, points_2.gather)(player, on, points, game);
    unit.destroy();
    game.engine.emit('spy:infiltrated', player, on, tile, points);
    return true;
};
exports.infiltrate = infiltrate;
//# sourceMappingURL=spies.js.map