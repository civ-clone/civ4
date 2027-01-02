"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.paidFromAbroad = exports.branchesWorth = exports.branchWorth = void 0;
const corporations_1 = require("../../corporations/lib/corporations");
const upkeep_1 = require("../../corporations/lib/upkeep");
/** What each thing a branch makes is worth beside a gold, where it isn't as much. */
const WORTH = {
    culture: 0.3,
    food: 1.5,
    production: 1.5,
};
/**
 * What a branch of `corporation` in `city` would be worth to its player a turn, in about as much as a gold is, less what it costs: more for
 *  whoever `runs` it. Ours.
 */
const branchWorth = (city, corporation, game, runs = (0, corporations_1.isRunBy)(city.player(), corporation, game)) => (0, corporations_1.suppliesIn)(city, corporation, game) === 0
    ? 0
    : Object.entries((0, corporations_1.madeIn)(city, corporation, game)).reduce((total, [kind, amount]) => { var _a; return total + amount * ((_a = WORTH[kind]) !== null && _a !== void 0 ? _a : 1); }, 0) +
        (runs ? corporation.headquarterCommerces.gold : 0) -
        (0, upkeep_1.branchCost)(city, corporation, game) / 100;
exports.branchWorth = branchWorth;
/** What all the branches in `player`'s cities are worth to them, or only those of corporations run from elsewhere. */
const branchesWorth = (player, game, onlyForeign = false) => game.cities
    .getByPlayer(player)
    .flatMap((city) => (0, corporations_1.corporationsIn)(city, game)
    .filter((corporation) => !onlyForeign || !(0, corporations_1.isRunBy)(player, corporation, game))
    .map((corporation) => (0, exports.branchWorth)(city, corporation, game)))
    .reduce((total, worth) => total + worth, 0);
exports.branchesWorth = branchesWorth;
/** What `player` is paid a turn by the branches there are in others' cities. */
const paidFromAbroad = (player, game) => [
    ...new Set(game.cities
        .getByPlayer(player)
        .flatMap((city) => (0, corporations_1.corporationsIn)(city, game))),
]
    .filter((corporation) => (0, corporations_1.isRunBy)(player, corporation, game))
    .reduce((total, corporation) => total +
    corporation.headquarterCommerces.gold *
        Math.max(0, (0, corporations_1.branchesOf)(corporation, game) -
            game.cities
                .getByPlayer(player)
                .filter((city) => (0, corporations_1.corporationsIn)(city, game).includes(corporation)).length), 0);
exports.paidFromAbroad = paidFromAbroad;
exports.default = exports.branchesWorth;
//# sourceMappingURL=branches.js.map