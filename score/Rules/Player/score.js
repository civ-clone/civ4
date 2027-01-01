"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const score_1 = require("../../lib/score");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Rank_1 = require("@civ-clone/core-power/Rules/Rank");
const Score_1 = require("@civ-clone/core-score/Rules/Score");
/** A score is a share of the world's people, its land, its advances and its wonders, and it's what players are ranked by. */
const getRules = (game) => [
    ...score_1.TERMS.map((term) => new Score_1.default(`civ4-score:player/score/${term}`, new Effect_1.default((player) => ({
        term,
        value: (0, score_1.scoreOf)(player, game)[term],
    })))),
    new Rank_1.default('civ4-score:player/rank', new Effect_1.default((player) => (0, score_1.runningScore)(player, game))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=score.js.map