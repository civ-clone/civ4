"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isChosenToWin = exports.areNuclearWeaponsBanned = exports.isTradeFree = exports.routesForAll = exports.forcedCivics = exports.isInForce = exports.isLasting = exports.voteCalled = void 0;
const votes_1 = require("../../tables/votes");
const Motion_1 = require("@civ-clone/base-council/Motion");
// What the councils have carried that still holds. Apart from the rest of them, as what a civic or a trade route is goes
//  by it, and who may vote goes by those.
const byKey = new Map(votes_1.votes.map((vote) => [vote.key, vote]));
/** What the tables say of `kind` of motion. */
const voteCalled = (kind) => {
    const vote = byKey.get(kind);
    if (vote === undefined) {
        throw new TypeError(`There is nothing to vote on called ${kind}.`);
    }
    return vote;
};
exports.voteCalled = voteCalled;
/** Whether what `vote` does goes on for as long as it isn't voted down, rather than being done once. */
const isLasting = ({ forceCivics, freeTrade, noNukes, tradeRoutes, }) => forceCivics !== undefined ||
    freeTrade === true ||
    noNukes === true ||
    tradeRoutes !== undefined;
exports.isLasting = isLasting;
const inForce = (game) => game
    .extension(Motion_1.resolutions)
    .entries()
    .map((motion) => byKey.get(motion.kind()))
    .filter((vote) => vote !== undefined);
const isInForce = (kind, game) => inForce(game).some(({ key }) => key === kind);
exports.isInForce = isInForce;
/** The civics that everybody has to have. */
const forcedCivics = (game) => inForce(game).flatMap(({ forceCivics }) => Object.keys(forceCivics !== null && forceCivics !== void 0 ? forceCivics : {}));
exports.forcedCivics = forcedCivics;
/** How many more cities each can trade with. */
const routesForAll = (game) => inForce(game).reduce((total, { tradeRoutes = 0 }) => total + tradeRoutes, 0);
exports.routesForAll = routesForAll;
/** Whether everybody trades with everybody, their borders open or not. */
const isTradeFree = (game) => inForce(game).some(({ freeTrade }) => freeTrade);
exports.isTradeFree = isTradeFree;
/** Whether nobody may make nuclear weapons. */
const areNuclearWeaponsBanned = (game) => inForce(game).some(({ noNukes }) => noNukes);
exports.areNuclearWeaponsBanned = areNuclearWeaponsBanned;
/** Whether the council called `name` has had `player` win: it's the last thing it decides. */
const isChosenToWin = (player, name, game) => game
    .extension(Motion_1.resolutions)
    .some((motion) => {
    var _a;
    return motion.council() === name &&
        ((_a = byKey.get(motion.kind())) === null || _a === void 0 ? void 0 : _a.victory) === true &&
        motion.player() === player;
});
exports.isChosenToWin = isChosenToWin;
//# sourceMappingURL=inForce.js.map