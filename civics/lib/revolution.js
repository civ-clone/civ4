"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.adoptCivics = exports.forceCivic = exports.resettle = exports.civicsToAdopt = exports.anarchyToAdopt = exports.endAnarchy = exports.beginAnarchy = exports.turnsHeldTo = exports.anarchyForCities = void 0;
const goldenAge_1 = require("@civ-clone/base-golden-age/goldenAge");
const civics_1 = require("./civics");
const civics_2 = require("../../tables/civics");
const PlayerCivics_1 = require("../PlayerCivics");
const currentWorld_1 = require("../../world/lib/currentWorld");
const defines_1 = require("../../tables/defines");
const eras_1 = require("../../tables/eras");
const forgetYields_1 = require("../../world/lib/forgetYields");
const settle_1 = require("../../happiness/lib/settle");
const speeds_1 = require("../../tables/speeds");
const traits_1 = require("../../civilizations/lib/traits");
const buildings_1 = require("../../buildings/lib/buildings");
const worldSize_1 = require("../../world/lib/worldSize");
const speed = speeds_1.speeds.find(({ key }) => key === 'Normal'), 
// Every game begins in the first, until a game can begin later.
[{ anarchyPercent: startPercent }] = eras_1.eras;
/** What `player`'s civics would be with each of `keys` in the place of the one of its kind. */
const withChanges = (player, keys, game) => (0, civics_1.civicsOf)(player, game).map((civic) => {
    var _a;
    return (_a = keys
        .map(civics_1.civicCalled)
        .find((other) => (other === null || other === void 0 ? void 0 : other.civicOptionType) === civic.civicOptionType)) !== null && _a !== void 0 ? _a : civic;
});
/** By how many percent Anarchy is longer than it'd be: a wonder can do away with it. */
const anarchyModifier = (player, game) => (0, buildings_1.workingFor)(player, game).reduce((total, { entry }) => { var _a; return total + ((_a = entry.anarchyModifier) !== null && _a !== void 0 ? _a : 0); }, 100);
/** How many turns of Anarchy a change that takes `base` and more for every so many cities comes to, for `player`. */
const anarchyForCities = (player, base, game) => {
    const longest = Math.min(defines_1.defines.MAX_ANARCHY_TURNS, 
    // Below nothing in the tables is for a trait that has no say in it, and left out is none at all.
    ...(0, traits_1.traitsOf)(player)
        .map(({ maxAnarchy }) => maxAnarchy !== null && maxAnarchy !== void 0 ? maxAnarchy : 0)
        .filter((turns) => turns >= 0));
    // Nobody minds anything in a golden age.
    if (longest === 0 || (0, goldenAge_1.inGoldenAge)(player, game)) {
        return 0;
    }
    const turns = Math.floor(((base +
        Math.floor((game.cities.getByPlayer(player).length *
            (0, worldSize_1.default)(game.landMasses).numCitiesAnarchyPercent) /
            100)) *
        Math.max(0, anarchyModifier(player, game))) /
        100);
    return turns === 0
        ? 0
        : Math.min(longest, Math.max(1, Math.floor((Math.floor((turns * speed.anarchyPercent) / 100) * startPercent) /
            100)));
};
exports.anarchyForCities = anarchyForCities;
/** For how many turns `player` holds to a change, where it's `turns` for most. */
const turnsHeldTo = (player, turns, game) => Math.max(1, Math.floor((anarchyModifier(player, game) * turns) / 100));
exports.turnsHeldTo = turnsHeldTo;
/** As many more `turns` of Anarchy among `player`'s people. */
const beginAnarchy = (player, turns, game) => {
    if (turns > 0) {
        game
            .extension(PlayerCivics_1.playerCivics)
            .forPlayer(player, (0, civics_1.civicsOf)(player, game).map(({ key }) => key))
            .addAnarchy(turns);
    }
};
exports.beginAnarchy = beginAnarchy;
/** Whatever Anarchy there is among `player`'s people is over. */
const endAnarchy = (player, game) => {
    var _a;
    if ((_a = game.extension(PlayerCivics_1.playerCivics).getByPlayer(player)) === null || _a === void 0 ? void 0 : _a.endAnarchy()) {
        (0, exports.resettle)(player, game);
        game.engine.emit('player:anarchy-over', player);
    }
};
exports.endAnarchy = endAnarchy;
/** How many turns of Anarchy there'd be if `player` took up each of `keys`. */
const anarchyToAdopt = (player, keys, game) => {
    const now = (0, civics_1.civicsOf)(player, game), changed = withChanges(player, keys, game).filter((civic) => !now.includes(civic));
    return changed.length === 0
        ? 0
        : (0, exports.anarchyForCities)(player, changed.reduce((total, civic) => total + civic.anarchyLength, 0) +
            defines_1.defines.BASE_CIVIC_ANARCHY_LENGTH, game);
};
exports.anarchyToAdopt = anarchyToAdopt;
/** What `player` could take up now that they don't have: nothing during Anarchy, nor for a while after they last did. */
const civicsToAdopt = (player, game) => {
    var _a, _b;
    if ((0, civics_1.anarchyFor)(player, game) > 0 ||
        ((_b = (_a = game.extension(PlayerCivics_1.playerCivics).getByPlayer(player)) === null || _a === void 0 ? void 0 : _a.settling()) !== null && _b !== void 0 ? _b : 0) > 0) {
        return [];
    }
    const now = (0, civics_1.civicsOf)(player, game);
    return civics_2.civics.filter((civic) => !now.includes(civic) && (0, civics_1.mayChoose)(player, civic, game));
};
exports.civicsToAdopt = civicsToAdopt;
/** What `player`'s people do and their tiles make goes by their civics, so it's all worked out again. */
const resettle = (player, game) => {
    var _a, _b;
    (0, forgetYields_1.forgetYields)(game, ...((_b = (_a = (0, currentWorld_1.currentWorld)(game.landMasses)) === null || _a === void 0 ? void 0 : _a.entries()) !== null && _b !== void 0 ? _b : []));
    game.cities.getByPlayer(player).forEach((city) => (0, settle_1.settle)(city, game));
};
exports.resettle = resettle;
/** Somebody else has `player` take up the civic called `key`, and hold to it: no Anarchy comes of it, as it wasn't their idea. */
const forceCivic = (player, key, game) => {
    const next = withChanges(player, [key], game).map((civic) => civic.key);
    game
        .extension(PlayerCivics_1.playerCivics)
        .forPlayer(player, next)
        .change(next, 0, (0, exports.turnsHeldTo)(player, defines_1.defines.MIN_REVOLUTION_TURNS, game));
    (0, exports.resettle)(player, game);
    game.engine.emit('player:civics-changed', player, [key], 0);
};
exports.forceCivic = forceCivic;
/**
 * `player` takes up each of `keys`, in the place of what they have of its kind: one revolution, however many they change.
 *  They have them at once, though there's nothing to be had of them while there's Anarchy. Says whether anything changed.
 */
const adoptCivics = (player, keys, game) => {
    const offered = (0, exports.civicsToAdopt)(player, game), chosen = [...new Set(keys)].map(civics_1.civicCalled), options = new Set(chosen.map((civic) => civic === null || civic === void 0 ? void 0 : civic.civicOptionType));
    // One of each kind, and each of them one they may have.
    if (chosen.length === 0 ||
        options.size < chosen.length ||
        !chosen.every((civic) => civic !== null && offered.includes(civic))) {
        return false;
    }
    const anarchy = (0, exports.anarchyToAdopt)(player, keys, game), settling = (0, exports.turnsHeldTo)(player, defines_1.defines.MIN_REVOLUTION_TURNS, game) + anarchy, next = withChanges(player, keys, game).map(({ key }) => key);
    game
        .extension(PlayerCivics_1.playerCivics)
        .forPlayer(player, next)
        .change(next, anarchy, settling);
    (0, exports.resettle)(player, game);
    game.engine.emit('player:civics-changed', player, keys, anarchy);
    return true;
};
exports.adoptCivics = adoptCivics;
//# sourceMappingURL=revolution.js.map