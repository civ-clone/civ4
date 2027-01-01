"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const End_1 = require("@civ-clone/core-turn-based-game/Rules/End");
const enemies_1 = require("../../../diplomacy/lib/enemies");
const defines_1 = require("../../../tables/defines");
const WarWeariness_1 = require("../../WarWeariness");
/** It wears off a little each turn, and a little faster in peace. */
const getRules = (game) => [
    new End_1.default('civ4-war-weariness:turn/end', new Effect_1.default(() => {
        const all = game.extension(WarWeariness_1.warWeariness);
        all.entries().forEach((war) => {
            const left = Math.max(0, war.points() + 100 * defines_1.defines.WW_DECAY_RATE);
            war.set((0, enemies_1.areEnemies)(war.player(), war.rival(), game)
                ? left
                : Math.floor((left * defines_1.defines.WW_DECAY_PEACE_PERCENT) / 100));
            if (war.points() === 0) {
                all.unregister(war);
            }
        });
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=end.js.map