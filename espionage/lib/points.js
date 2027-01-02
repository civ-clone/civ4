"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.gatherAll = exports.gather = exports.weigh = exports.weightOf = exports.MOST_WEIGHT = exports.shareOut = exports.isWatchingFor = exports.pointsEver = exports.pointsAgainst = exports.rivalsOf = void 0;
const Dossier_1 = require("../Dossier");
const hasMet_1 = require("../../diplomacy/lib/hasMet");
const cityCulture_1 = require("../../culture/lib/cityCulture");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const SpyNetwork_1 = require("../SpyNetwork");
/** Those `player` could gather anything against: whoever they've met who's still about. */
const rivalsOf = (player, game) => game.players.filter((other) => other !== player &&
    !(0, isBarbarian_1.default)(other) &&
    (0, cityCulture_1.isAlive)(other, game) &&
    (0, hasMet_1.hasMet)(player, other, game));
exports.rivalsOf = rivalsOf;
/** What `player` has gathered against `on` and not yet spent. */
const pointsAgainst = (player, on, game) => { var _a, _b; return (_b = (_a = game.extension(Dossier_1.dossiers).of(player, on)) === null || _a === void 0 ? void 0 : _a.points()) !== null && _b !== void 0 ? _b : 0; };
exports.pointsAgainst = pointsAgainst;
/** All that `player` has ever made. */
const pointsEver = (player, game) => { var _a, _b; return (_b = (_a = game.extension(SpyNetwork_1.spyNetworks).getByPlayer(player)) === null || _a === void 0 ? void 0 : _a.ever()) !== null && _b !== void 0 ? _b : 0; };
exports.pointsEver = pointsEver;
/** Whether `player` is watching for `other`'s spies. */
const isWatchingFor = (player, other, game) => {
    var _a, _b;
    return ((_b = (_a = game.extension(Dossier_1.dossiers).of(player, other)) === null || _a === void 0 ? void 0 : _a.watchedUntil()) !== null && _b !== void 0 ? _b : 0) >
        game.turn.value();
};
exports.isWatchingFor = isWatchingFor;
/**
 * `total` shared out by `weights`, and what doesn't divide one at a time among those with the most, the first of them
 *  first. Alike for all where nobody has any.
 */
const shareOut = (total, weights) => {
    const sum = weights.reduce((all, weight) => all + weight, 0), most = Math.max(0, ...weights), top = weights.flatMap((weight, index) => (weight === most ? [index] : [])), shares = weights.map((weight) => sum === 0 ? 0 : Math.floor((total * weight) / sum)), left = total - shares.reduce((all, share) => all + share, 0);
    top.forEach((index, place) => {
        shares[index] +=
            Math.floor(left / top.length) + (place < left % top.length ? 1 : 0);
    });
    return shares;
};
exports.shareOut = shareOut;
/** The most that one rival weighs beside the rest. */
exports.MOST_WEIGHT = 99;
/** How much of what `player` makes is gathered against `on`, beside what each of the others weighs. */
const weightOf = (player, on, game) => { var _a, _b; return (_b = (_a = game.extension(Dossier_1.dossiers).of(player, on)) === null || _a === void 0 ? void 0 : _a.weight()) !== null && _b !== void 0 ? _b : 0; };
exports.weightOf = weightOf;
const weigh = (player, on, weight, game) => {
    const whole = Math.min(exports.MOST_WEIGHT, Math.max(0, Math.floor(weight)));
    if (Number.isFinite(whole) && whole !== (0, exports.weightOf)(player, on, game)) {
        game.extension(Dossier_1.dossiers).open(player, on).weigh(whole);
    }
};
exports.weigh = weigh;
/** `player` gathers `points` against `on`. */
const gather = (player, on, points, game) => {
    game.extension(Dossier_1.dossiers).open(player, on).gain(points);
    game.extension(SpyNetwork_1.spyNetworks).forPlayer(player).add(points);
};
exports.gather = gather;
/** What `player`'s cities made this turn is gathered against those they've met. With nobody to gather it against, it's lost. */
const gatherAll = (player, game) => {
    var _a, _b;
    const points = (_b = (_a = game.extension(SpyNetwork_1.spyNetworks).getByPlayer(player)) === null || _a === void 0 ? void 0 : _a.take()) !== null && _b !== void 0 ? _b : 0;
    if (points === 0) {
        return;
    }
    const rivals = (0, exports.rivalsOf)(player, game), weights = rivals.map((rival) => (0, exports.weightOf)(player, rival, game)), shares = (0, exports.shareOut)(points, weights);
    rivals.forEach((rival, index) => {
        if (shares[index] > 0) {
            game.extension(Dossier_1.dossiers).open(player, rival).gain(shares[index]);
        }
    });
    game.extension(SpyNetwork_1.spyNetworks).forPlayer(player).add(points);
};
exports.gatherAll = gatherAll;
//# sourceMappingURL=points.js.map