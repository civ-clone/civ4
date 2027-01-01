"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.religiousAnger = void 0;
const religions_1 = require("./religions");
const enemies_1 = require("../../diplomacy/lib/enemies");
const defines_1 = require("../../tables/defines");
/** How many of `city`'s people, in thousandths, would sooner not fight those who share a religion with them: by how much of the world they have it in. */
const religiousAnger = (city, game) => {
    const here = (0, religions_1.religionsIn)(city, game), all = game.cities.filter((other) => !other.destroyed()).length;
    if (here.length === 0 || all === 0) {
        return 0;
    }
    const theirs = game.players
        .filter((player) => player !== city.player() && (0, enemies_1.areEnemies)(city.player(), player, game))
        .reduce((total, player) => {
        const state = (0, religions_1.stateReligionOf)(player, game);
        return state !== null && here.includes(state)
            ? total + (0, religions_1.citiesWith)(state, game, player)
            : total;
    }, 0);
    return Math.floor(Math.floor((defines_1.defines.RELIGION_PERCENT_ANGER * theirs) / all) / here.length);
};
exports.religiousAnger = religiousAnger;
exports.default = exports.religiousAnger;
//# sourceMappingURL=anger.js.map