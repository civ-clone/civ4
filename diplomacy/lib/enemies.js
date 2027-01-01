"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.areEnemies = void 0;
const treatyLevel_1 = require("@civ-clone/base-diplomacy/lib/treatyLevel");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
/** Whether `player` and `other` are at war: nothing they've agreed stops them fighting, as nothing does barbarians. */
const areEnemies = (player, other, { interactions }) => player !== other &&
    ((0, isBarbarian_1.default)(player) ||
        (0, isBarbarian_1.default)(other) ||
        !(0, treatyLevel_1.hasTreatyLevel)({ interactionRegistry: interactions }, player, other, treatyLevel_1.TreatyLevel.Ceasefire));
exports.areEnemies = areEnemies;
exports.default = exports.areEnemies;
//# sourceMappingURL=enemies.js.map