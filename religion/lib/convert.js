"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.adoptReligion = exports.forceReligion = exports.religionsToAdopt = exports.anarchyToConvert = void 0;
const religions_1 = require("./religions");
const civics_1 = require("../../civics/lib/civics");
const revolution_1 = require("../../civics/lib/revolution");
const defines_1 = require("../../tables/defines");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const PlayerReligion_1 = require("../PlayerReligion");
const religionTable_1 = require("../religionTable");
/** How many turns of Anarchy it takes `player` to change their state's religion. */
const anarchyToConvert = (player, game) => (0, revolution_1.anarchyForCities)(player, defines_1.defines.BASE_RELIGION_ANARCHY_LENGTH, game);
exports.anarchyToConvert = anarchyToConvert;
/** What `player`'s state could take up now: any religion that's in a city of theirs, or none again. */
const religionsToAdopt = (player, game) => {
    var _a, _b;
    const own = game.extension(PlayerReligion_1.playerReligions).getByPlayer(player), now = (_a = own === null || own === void 0 ? void 0 : own.religion()) !== null && _a !== void 0 ? _a : null;
    if ((0, isBarbarian_1.default)(player) ||
        (0, civics_1.anarchyFor)(player, game) > 0 ||
        ((_b = own === null || own === void 0 ? void 0 : own.settling()) !== null && _b !== void 0 ? _b : 0) > 0 ||
        !(0, civics_1.hasCivic)(player, ({ stateReligion }) => stateReligion, game)) {
        return [];
    }
    return [
        ...religionTable_1.religionTable
            .filter((known) => (0, religions_1.citiesWith)(known, game, player) > 0)
            .map((known) => (0, religions_1.foundedAs)(known, game)),
        null,
    ].filter((religion) => religion !== now);
};
exports.religionsToAdopt = religionsToAdopt;
/** Somebody else has `player`'s state take up `religion`, and hold to it: no Anarchy comes of it. */
const forceReligion = (player, religion, game) => {
    game
        .extension(PlayerReligion_1.playerReligions)
        .forPlayer(player)
        .change(religion, (0, revolution_1.turnsHeldTo)(player, defines_1.defines.MIN_CONVERSION_TURNS, game));
    (0, revolution_1.resettle)(player, game);
    game.engine.emit('player:religion-changed', player, religion, 0);
};
exports.forceReligion = forceReligion;
/** `player`'s state takes up `religion`, or none. Says whether it did. */
const adoptReligion = (player, religion, game) => {
    if (!(0, exports.religionsToAdopt)(player, game).includes(religion)) {
        return false;
    }
    const anarchy = (0, exports.anarchyToConvert)(player, game);
    game
        .extension(PlayerReligion_1.playerReligions)
        .forPlayer(player)
        .change(religion, (0, revolution_1.turnsHeldTo)(player, defines_1.defines.MIN_CONVERSION_TURNS, game) + anarchy);
    (0, revolution_1.beginAnarchy)(player, anarchy, game);
    (0, revolution_1.resettle)(player, game);
    game.engine.emit('player:religion-changed', player, religion, anarchy);
    return true;
};
exports.adoptReligion = adoptReligion;
//# sourceMappingURL=convert.js.map