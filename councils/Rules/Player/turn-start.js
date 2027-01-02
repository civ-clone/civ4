"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const sessions_1 = require("../../lib/sessions");
const isComputer_1 = require("../../../diplomacy/lib/isComputer");
/** People are asked at the start of their turn for what a council wants of them. Nothing here waits for an answer. */
const getRules = (game) => [
    new TurnStart_1.default('civ4-councils:player/turn-start/ask', new Priority_1.default(new Priorities_1.Low().value() + 3), new Criterion_1.default((player) => !(0, isComputer_1.isComputer)(player, game)), new Effect_1.default((player) => {
        (0, sessions_1.askPerson)(player, game).catch(console.error);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=turn-start.js.map