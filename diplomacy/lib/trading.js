"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mayAskForPeace = exports.hasDeals = exports.refusesFor = exports.knowsTrading = void 0;
const attitude_1 = require("./attitude");
const MayOpenTalks_1 = require("@civ-clone/base-diplomacy/Rules/MayOpenTalks");
const advanceTable_1 = require("../../science/advanceTable");
const leaders_1 = require("./leaders");
/** Whether `player` has learnt how `what` is traded: one of the two it's between has to have. */
const knowsTrading = (player, what, { playerResearch }) => playerResearch
    .getBy('player', player)
    .some((research) => research
    .complete()
    .some((advance) => { var _a; return ((_a = (0, advanceTable_1.knownAdvance)(advance.sourceClass())) === null || _a === void 0 ? void 0 : _a.entry[what]) === true; }));
exports.knowsTrading = knowsTrading;
/** Whether `player`'s leader feels too little for `other` to give them what it keeps for those it feels more for. */
const refusesFor = (player, other, what, game) => {
    const refuses = (0, leaders_1.temperOf)(player)[what];
    return (refuses !== undefined &&
        attitude_1.attitudeLevels.indexOf((0, attitude_1.attitudeLevel)(player, other, game)) <=
            attitude_1.attitudeLevels.indexOf(refuses));
};
exports.refusesFor = refusesFor;
/** Whether the game has somewhere for leaders to trade, as with the Deals add-on: its rules let somebody talk to them. */
const hasDeals = ({ rules }) => rules.get(MayOpenTalks_1.default).length > 0;
exports.hasDeals = hasDeals;
/**
 * Whether a person who plays `other` has any way to talk to `player`'s leader, as where the game has its deals. Not whether
 *  it would hear them just now, which it won't in a war's first turns: what counts is that there's a way for one to end.
 */
const mayAskForPeace = (player, other, { rules }) => rules.get(MayOpenTalks_1.default).some((rule) => rule.validate(other, player));
exports.mayAskForPeace = mayAskForPeace;
//# sourceMappingURL=trading.js.map