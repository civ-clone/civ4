"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.barbarianLearning = void 0;
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const defines_1 = require("../../tables/defines");
/** How much of `advance` barbarians learn in a turn, in percent, by how many of the civilizations know it: none until enough do. */
const barbarianLearning = (advance, { playerResearch, players, rules, }) => {
    const all = (0, civilizations_1.default)(players.entries(), rules), knowing = all.filter((player) => playerResearch.getByPlayer(player).completed(advance));
    return Math.floor((defines_1.defines.BARBARIAN_FREE_TECH_PERCENT * knowing.length) /
        Math.max(1, all.length));
};
exports.barbarianLearning = barbarianLearning;
exports.default = exports.barbarianLearning;
//# sourceMappingURL=barbarianLearning.js.map