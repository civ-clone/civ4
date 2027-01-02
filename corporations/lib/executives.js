"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.openBranch = exports.mayOpen = exports.employerOf = exports.openingChance = exports.openingCost = void 0;
const Yields_1 = require("../../city/Yields");
const corporationTable_1 = require("../corporationTable");
const corporations_1 = require("./corporations");
const defines_1 = require("../../tables/defines");
const costs_1 = require("../../treasury/lib/costs");
const unitTable_1 = require("../../unit/unitTable");
/** What it costs `player` to open a branch of `corporation` in `city`: more abroad, and to take the place of a rival. */
const openingCost = (player, city, corporation, game) => (0, corporations_1.corporationsIn)(city, game)
    .filter((other) => (0, corporationTable_1.isRival)(corporation, other) && (0, corporations_1.isActiveIn)(city, other, game))
    .reduce((cost, { spreadFactor }) => Math.floor((cost * (100 + spreadFactor)) / 100), Math.floor((Math.floor((corporation.spreadCost * (100 + (0, costs_1.inflationFor)(player, game))) / 100) *
    (city.player() === player
        ? 100
        : defines_1.defines.CORPORATION_FOREIGN_SPREAD_COST_PERCENT)) /
    100));
exports.openingCost = openingCost;
/** How likely `unit` is to have `corporation` take hold in `city`, in a hundred: less abroad, and the more others are there. */
const openingChance = (unit, city, corporation, game) => {
    var _a, _b, _c;
    const chance = (_c = (_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.corporationSpreads) === null || _b === void 0 ? void 0 : _b[corporation.key]) !== null && _c !== void 0 ? _c : 0, own = city.player() === unit.player() ? chance : Math.floor(chance / 2), all = corporationTable_1.corporations.length;
    return (own +
        Math.floor(((all - (0, corporations_1.corporationsIn)(city, game).length) * (100 - own)) / all));
};
exports.openingChance = openingChance;
/** The corporation `unit` works for, or nothing for anybody who's no Executive. */
const employerOf = (unit) => {
    var _a, _b;
    const [key] = Object.keys((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.corporationSpreads) !== null && _b !== void 0 ? _b : {});
    return key === undefined ? null : (0, corporationTable_1.corporationCalled)(key);
};
exports.employerOf = employerOf;
/** Whether `unit` could open a branch of theirs in `city`, if its player has the gold for it. */
const mayOpen = (unit, city, game) => {
    const corporation = (0, exports.employerOf)(unit);
    return (corporation !== null &&
        (0, corporations_1.isLetIn)(unit.player(), corporation, game) &&
        (0, corporations_1.mayOpenIn)(city, corporation, game));
};
exports.mayOpen = mayOpen;
/** `unit` sets about opening a branch in the city they're in. It's paid for and they're spent, whatever comes of it. */
const openBranch = (unit, game) => {
    const city = game.cities.getByTile(unit.tile()), corporation = (0, exports.employerOf)(unit);
    if (unit.destroyed() ||
        city === null ||
        corporation === null ||
        !(0, exports.mayOpen)(unit, city, game)) {
        return false;
    }
    const player = unit.player(), treasury = game.playerTreasuries.getByPlayerAndType(player, Yields_1.Gold), cost = (0, exports.openingCost)(player, city, corporation, game);
    if (treasury.value() < cost) {
        return false;
    }
    const opens = Math.floor(game.rng() * 100) < (0, exports.openingChance)(unit, city, corporation, game);
    treasury.subtract(cost);
    if (opens) {
        (0, corporations_1.openIn)(city, corporation, game);
    }
    game.engine.emit('corporation:mission', unit, city, corporation.key, opens);
    unit.destroy();
    return true;
};
exports.openBranch = openBranch;
exports.default = exports.openBranch;
//# sourceMappingURL=executives.js.map