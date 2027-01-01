"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const cost_1 = require("../../lib/cost");
const StrategyNote_1 = require("@civ-clone/core-strategy/StrategyNote");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const advanceTable_1 = require("../../advanceTable");
const barbarianLearning_1 = require("../../lib/barbarianLearning");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
/**
 * Barbarians research nothing, but pick up what others know, a little each turn, and sooner the more of them know it.
 */
const getRules = (game) => [
    new TurnStart_1.default('civ4-science:player/turn-start/barbarians-learn', new Priorities_1.High(), new Criterion_1.default(isBarbarian_1.isBarbarian), new Effect_1.default((player) => {
        var _a;
        const key = (0, StrategyNote_1.generateKey)('civ4-science:learning', player), learning = {
            ...(_a = game.strategyNotes.getByKey(key)) === null || _a === void 0 ? void 0 : _a.value(),
        }, research = game.playerResearch.getByPlayer(player);
        advanceTable_1.advanceTable
            .filter(({ advance, entry }) => !entry.repeat && !research.completed(advance))
            .forEach(({ advance, entry }) => {
            var _a;
            const percent = (0, barbarianLearning_1.barbarianLearning)(advance, game);
            if (percent === 0) {
                return;
            }
            const price = (0, cost_1.listPrice)(advance, player, game), learnt = ((_a = learning[entry.key]) !== null && _a !== void 0 ? _a : 0) + Math.floor((price * percent) / 100);
            if (learnt < price) {
                learning[entry.key] = learnt;
                return;
            }
            delete learning[entry.key];
            research.addAdvance(advance);
        });
        game.strategyNotes.replace(new StrategyNote_1.StrategyNote(key, learning));
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=barbarians.js.map