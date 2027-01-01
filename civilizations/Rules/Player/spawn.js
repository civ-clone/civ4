"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Spawn_1 = require("@civ-clone/core-player/Rules/Spawn");
const advanceTable_1 = require("../../../science/advanceTable");
const isHuman_1 = require("@civ-clone/base-difficulty/lib/isHuman");
const level_1 = require("../../../difficulty/level");
const civilizationTable_1 = require("../../civilizationTable");
/** What each player knows from the start: what their civilization does, and what the difficulty gives everybody, or only the computer players. */
const getRules = (game) => [
    new Spawn_1.default('civ4-civilizations:player/spawn/starting-advances', new Effect_1.default((player) => {
        var _a;
        const research = game.playerResearch.getByPlayer(player), { aiFreeTechs, freeTechs } = (0, level_1.levelNumbers)(game.difficulty);
        Object.keys({
            ...freeTechs,
            ...((0, isHuman_1.isHuman)(player, game.clients) ? {} : aiFreeTechs),
            ...(_a = (0, civilizationTable_1.civilizationOf)(player)) === null || _a === void 0 ? void 0 : _a.freeTechs,
        }).forEach((key) => research.addAdvance((0, advanceTable_1.advanceOf)(key), { starting: true }));
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=spawn.js.map