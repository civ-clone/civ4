"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.levelOf = exports.levelNumbers = void 0;
const difficulties_1 = require("../tables/difficulties");
const Difficulties_1 = require("./Difficulties");
const defines_1 = require("../tables/defines");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const isHuman_1 = require("@civ-clone/base-difficulty/lib/isHuman");
/**
 * What the game's level changes. A game with none set is at Noble, where nobody has the better of it, and one beyond the
 *  last, from another rule set's level, plays as the last.
 */
const levelNumbers = (gameDifficultyRegistry) => {
    var _a;
    return difficulties_1.difficulties[Math.min(((_a = gameDifficultyRegistry.get()) !== null && _a !== void 0 ? _a : Difficulties_1.Noble).level(), difficulties_1.difficulties.length - 1)];
};
exports.levelNumbers = levelNumbers;
const rowOf = (level) => difficulties_1.difficulties.find(({ key }) => key === level), computers = rowOf(defines_1.defines.AI_HANDICAP), barbarians = rowOf(defines_1.defines.BARBARIAN_HANDICAP);
/**
 * The level `player` itself plays at: the game's for a person, and the same one always for a computer player, or for the barbarians. What the
 *  game's level gives the computer players comes on top, in its own row's `ai…` numbers.
 */
const levelOf = (player, gameDifficultyRegistry, clientRegistry) => (0, isHuman_1.default)(player, clientRegistry)
    ? (0, exports.levelNumbers)(gameDifficultyRegistry)
    : (0, isBarbarian_1.default)(player)
        ? barbarians
        : computers;
exports.levelOf = levelOf;
exports.default = exports.levelNumbers;
//# sourceMappingURL=level.js.map