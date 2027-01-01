"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const BattleFought_1 = require("@civ-clone/base-unit-action-attack/Rules/BattleFought");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Retreated_1 = require("@civ-clone/base-unit-action-attack/Rules/Retreated");
const experience_1 = require("../../../promotions/Rules/experience");
const defines_1 = require("../../../tables/defines");
const greatGenerals_1 = require("@civ-clone/base-great-general/greatGenerals");
const generals_1 = require("../../lib/generals");
const prefix = 'civ4-great-people', { EXPERIENCE_FROM_WITHDRAWL, GREAT_GENERALS_THRESHOLD, GREAT_GENERALS_THRESHOLD_INCREASE, GREAT_GENERALS_THRESHOLD_INCREASE_TEAM, } = defines_1.defines, 
// A player's own, and what anybody's in their team adds, themself too.
step = (GREAT_GENERALS_THRESHOLD *
    (GREAT_GENERALS_THRESHOLD_INCREASE +
        GREAT_GENERALS_THRESHOLD_INCREASE_TEAM)) /
    100;
/** Great Generals come of what units learn by fighting, each dearer than the last, and the more so every ten of them. */
const getRules = (game) => [
    ...(0, greatGenerals_1.greatGeneralThresholdRules)(game, {
        prefix,
        numbers: {
            first: GREAT_GENERALS_THRESHOLD,
            step,
            every: 10,
        },
    }),
    new BattleFought_1.default(`${prefix}:unit/battle-fought/great-general`, new Effect_1.default((winner, loser, action, attack, defence) => {
        const attacked = action.unit() === loser;
        (0, generals_1.learnOfBattle)(winner.player(), loser.player(), attacked
            ? (0, experience_1.battleExperience)(loser, true, attack, defence)
            : (0, experience_1.battleExperience)(loser, false, defence, attack), action.to(), game);
    })),
    new Retreated_1.default(`${prefix}:unit/retreated/great-general`, new Effect_1.default((unit, from, to, action) => (0, generals_1.learnOfBattle)(unit.player(), from.player(), EXPERIENCE_FROM_WITHDRAWL, action.to(), game))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=generals.js.map