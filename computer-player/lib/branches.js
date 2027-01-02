"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.branchesToCome = exports.paidFromAbroad = exports.branchesWorth = exports.branchGain = exports.branchWorth = exports.paidForBranches = void 0;
const corporations_1 = require("../../corporations/lib/corporations");
const corporationTable_1 = require("../../corporations/corporationTable");
const FoundedCorporation_1 = require("../../corporations/FoundedCorporation");
const costs_1 = require("../../treasury/lib/costs");
const upkeep_1 = require("../../corporations/lib/upkeep");
const maintenance_1 = require("../../treasury/lib/maintenance");
/** What each thing a branch makes is worth beside a gold, where it isn't as much. */
const WORTH = {
    culture: 0.3,
    food: 1.5,
    production: 1.5,
};
/** What of `amount`, in hundredths of a gold, `city` really costs its player: less what's been built there saves, and more as everything gets dearer. */
const paidFor = (city, amount, game) => (amount *
    (0, maintenance_1.maintenancePercent)(city, game) *
    (100 + (0, costs_1.inflationFor)(city.player(), game))) /
    1000000;
/** What all the branches in `player`'s cities cost them a turn. */
const paidForBranches = (player, game) => game.cities
    .getByPlayer(player)
    .reduce((total, city) => total + paidFor(city, (0, upkeep_1.branchesCost)(city, game), game), 0);
exports.paidForBranches = paidForBranches;
/**
 * What a branch of `corporation` in `city` would be worth to its player a turn, in about as much as a gold is, less what it costs: more for
 *  whoever `runs` it. Ours.
 */
const branchWorth = (city, corporation, game, runs = (0, corporations_1.isRunBy)(city.player(), corporation, game)) => (0, corporations_1.suppliesIn)(city, corporation, game) === 0
    ? 0
    : Object.entries((0, corporations_1.madeIn)(city, corporation, game)).reduce((total, [kind, amount]) => { var _a; return total + amount * ((_a = WORTH[kind]) !== null && _a !== void 0 ? _a : 1); }, 0) +
        (runs ? corporation.headquarterCommerces.gold : 0) -
        paidFor(city, (0, upkeep_1.branchCost)(city, corporation, game), game);
exports.branchWorth = branchWorth;
/**
 * What `player` would be the better for a turn with a branch of `corporation` in `city`, theirs or another's: less what
 *  those it'd drive out are worth to them. So nobody changes one for another and back. Nothing, where it couldn't open.
 */
const branchGain = (player, city, corporation, game, runs = (0, corporations_1.isRunBy)(player, corporation, game)) => {
    if ((0, corporations_1.suppliesIn)(city, corporation, game) === 0 ||
        (0, corporations_1.isRivalsSeat)(city, corporation, game)) {
        return 0;
    }
    const worth = (each, isTheirs) => city.player() === player
        ? (0, exports.branchWorth)(city, each, game, isTheirs)
        : isTheirs
            ? each.headquarterCommerces.gold
            : 0;
    return (0, corporations_1.corporationsIn)(city, game)
        .filter((other) => (0, corporationTable_1.isRival)(corporation, other) && (0, corporations_1.isLetIn)(city.player(), other, game))
        .reduce((gain, other) => gain - worth(other, (0, corporations_1.isRunBy)(player, other, game)), worth(corporation, runs));
};
exports.branchGain = branchGain;
/** What all the branches in `player`'s cities are worth to them, or only those of corporations run from elsewhere. */
const branchesWorth = (player, game, onlyForeign = false) => game.cities
    .getByPlayer(player)
    .flatMap((city) => (0, corporations_1.corporationsIn)(city, game)
    .filter((corporation) => !onlyForeign || !(0, corporations_1.isRunBy)(player, corporation, game))
    .map((corporation) => (0, exports.branchWorth)(city, corporation, game)))
    .reduce((total, worth) => total + worth, 0);
exports.branchesWorth = branchesWorth;
/** The corporations `player` runs. */
const runBy = (player, game) => game
    .extension(FoundedCorporation_1.foundedCorporations)
    .map((founded) => (0, corporationTable_1.corporationCalled)(founded.name()))
    .filter((corporation) => (0, corporations_1.isRunBy)(player, corporation, game));
/** What `player` is paid a turn by the branches there are in others' cities. */
const paidFromAbroad = (player, game) => runBy(player, game).reduce((total, corporation) => {
    var _a, _b;
    return total +
        corporation.headquarterCommerces.gold *
            ((_b = (_a = game
                .extension(FoundedCorporation_1.foundedCorporations)
                .called(corporation.key)) === null || _a === void 0 ? void 0 : _a.cities()) !== null && _b !== void 0 ? _b : []).filter((city) => city.player() !== player &&
                (0, corporations_1.isLetIn)(city.player(), corporation, game)).length;
}, 0);
exports.paidFromAbroad = paidFromAbroad;
/** What the branches `player` has yet to open in their own cities, of corporations they run, would be worth to them. */
const branchesToCome = (player, game) => {
    const cities = game.cities.getByPlayer(player);
    return runBy(player, game).reduce((total, corporation) => cities
        .filter((city) => !(0, corporations_1.corporationsIn)(city, game).includes(corporation))
        .reduce((sum, city) => sum + Math.max(0, (0, exports.branchGain)(player, city, corporation, game)), total), 0);
};
exports.branchesToCome = branchesToCome;
exports.default = exports.branchesWorth;
//# sourceMappingURL=branches.js.map