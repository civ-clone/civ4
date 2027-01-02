"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mayAskForPeace = exports.hasDeals = exports.keepsAdvance = exports.advancesFor = exports.refusesFor = exports.knowsTrading = void 0;
const attitude_1 = require("./attitude");
const MayOpenTalks_1 = require("@civ-clone/base-diplomacy/Rules/MayOpenTalks");
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const hasMet_1 = require("./hasMet");
const advanceTable_1 = require("../../science/advanceTable");
const level_1 = require("../../difficulty/level");
const base_attitude_1 = require("@civ-clone/base-attitude");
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
/** What `player` has learnt that `other` could make something of: it has all that goes before it. */
const advancesFor = (player, other, { playerResearch }) => {
    const [ours] = playerResearch.getBy('player', player), [theirs] = playerResearch.getBy('player', other);
    return ours === undefined || theirs === undefined
        ? []
        : theirs
            .available()
            .filter((advance) => !advance.repeatable && ours.completed(advance));
};
exports.advancesFor = advancesFor;
/**
 * Whether `player`'s leader would keep `advance` from `other`, whatever it had for it: it doesn't care for them enough, it
 *  would be among the first to let it out of its hands, or they've had too many from everybody already, and `more` at once.
 */
const keepsAdvance = (player, other, advance, game, more = 0) => {
    var _a, _b, _c;
    if ((0, exports.refusesFor)(player, other, 'techRefuseAttitudeThreshold', game)) {
        return true;
    }
    // A friend may have any.
    if ((0, attitude_1.attitudeLevel)(player, other, game) === 'Friendly') {
        return false;
    }
    const temper = (0, leaders_1.temperOf)(player), level = (0, level_1.levelOf)(other, game.difficulty, game.clients), met = (0, civilizations_1.civilizations)(game.players.entries(), game.rules).filter((each) => each !== player && each !== other && (0, hasMet_1.hasMet)(player, each, game)), known = met.filter((each) => game.playerResearch
        .getBy('player', each)
        .some((research) => research.completed(advance))).length, wanted = ((_a = temper.techTradeKnownPercent) !== null && _a !== void 0 ? _a : 0) *
        (1 + ((_b = level.techTradeKnownModifier) !== null && _b !== void 0 ? _b : 0) / 100);
    return (
    // Where it knows nobody else, it can't tell.
    (met.length === 0 ? wanted > 0 : (100 * known) / met.length < wanted) ||
        (0, base_attitude_1.remembered)(game, player, other, 'ReceivedTechFromAny') + more >
            ((_c = temper.noTechTradeThreshold) !== null && _c !== void 0 ? _c : 0) * (1 + level.noTechTradeModifier / 100));
};
exports.keepsAdvance = keepsAdvance;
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