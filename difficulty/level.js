"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.levelNumbers = void 0;
const difficulties_1 = require("../tables/difficulties");
const Difficulties_1 = require("./Difficulties");
/**
 * What the game's level changes. A game with none set is at Noble, where nobody has the better of it, and one beyond the
 *  last, from another rule set's level, plays as the last.
 */
const levelNumbers = (gameDifficultyRegistry) => {
    var _a;
    return difficulties_1.difficulties[Math.min(((_a = gameDifficultyRegistry.get()) !== null && _a !== void 0 ? _a : Difficulties_1.Noble).level(), difficulties_1.difficulties.length - 1)];
};
exports.levelNumbers = levelNumbers;
exports.default = exports.levelNumbers;
//# sourceMappingURL=level.js.map