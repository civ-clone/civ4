"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.openIn = exports.mayOpenIn = exports.isRivalsSeat = exports.madeIn = exports.branchesOf = exports.isActiveIn = exports.suppliesIn = exports.isLetIn = exports.isRunBy = exports.corporationsIn = void 0;
const corporationTable_1 = require("../corporationTable");
const resources_1 = require("../../network/lib/resources");
const FoundedCorporation_1 = require("../FoundedCorporation");
const civics_1 = require("../../civics/lib/civics");
const settle_1 = require("../../happiness/lib/settle");
const worldSize_1 = require("../../world/lib/worldSize");
/** The corporations with a branch in `city`, whether they do anything there or not. */
const corporationsIn = (city, game) => game
    .extension(FoundedCorporation_1.foundedCorporations)
    .inCity(city)
    .map((founded) => (0, corporationTable_1.corporationCalled)(founded.name()));
exports.corporationsIn = corporationsIn;
/** Whether `player` has the city `corporation` is run from. */
const isRunBy = (player, { key }, game) => {
    var _a, _b;
    return ((_b = (_a = game.extension(FoundedCorporation_1.foundedCorporations).called(key)) === null || _a === void 0 ? void 0 : _a.headquarters()) === null || _b === void 0 ? void 0 : _b.player()) ===
        player;
};
exports.isRunBy = isRunBy;
/** Whether `player` lets `corporation` do business in their cities: some civics have none, or only the player's own. */
const isLetIn = (player, corporation, game) => !(0, civics_1.hasCivic)(player, ({ noCorporations }) => noCorporations, game) &&
    ((0, exports.isRunBy)(player, corporation, game) ||
        !(0, civics_1.hasCivic)(player, ({ noForeignCorporations }) => noForeignCorporations, game));
exports.isLetIn = isLetIn;
/** How many of what `corporation` uses `city` has, counting each of a kind. */
const suppliesIn = (city, { prereqBonuses }, game) => {
    const amountOf = (0, resources_1.amountsIn)(city, game);
    return prereqBonuses.reduce((total, key) => total + amountOf(key), 0);
};
exports.suppliesIn = suppliesIn;
/** Whether `corporation` has a branch in `city` that does something: it's let in, and has something to work with. */
const isActiveIn = (city, corporation, game) => {
    var _a, _b;
    return ((_b = (_a = game.extension(FoundedCorporation_1.foundedCorporations).called(corporation.key)) === null || _a === void 0 ? void 0 : _a.has(city)) !== null && _b !== void 0 ? _b : false) &&
        (0, exports.isLetIn)(city.player(), corporation, game) &&
        (0, exports.suppliesIn)(city, corporation, game) > 0;
};
exports.isActiveIn = isActiveIn;
/** In how many cities anywhere `corporation` has a branch that whoever's city it is lets it have. */
const branchesOf = (corporation, game) => {
    var _a, _b;
    return ((_b = (_a = game.extension(FoundedCorporation_1.foundedCorporations).called(corporation.key)) === null || _a === void 0 ? void 0 : _a.cities()) !== null && _b !== void 0 ? _b : []).filter((city) => (0, exports.isLetIn)(city.player(), corporation, game)).length;
};
exports.branchesOf = branchesOf;
/** What `corporation` would make in `city` a turn, for what it'd have to work with there: more of it, in a smaller world. */
const madeIn = (city, corporation, game) => {
    const amountOf = (0, resources_1.amountsIn)(city, game), { corporationMaintenancePercent } = (0, worldSize_1.worldSizeOf)(game.landMasses);
    return Object.fromEntries(Object.entries({
        ...corporation.yieldsProduced,
        ...corporation.commercesProduced,
    }).map(([kind, amount]) => [
        kind,
        // Each resource's is rounded down, and then all of it up.
        Math.ceil(corporation.prereqBonuses.reduce((total, key) => total +
            Math.floor((amount * amountOf(key) * corporationMaintenancePercent) / 100), 0) / 100),
    ]));
};
exports.madeIn = madeIn;
/** Whether a corporation that `corporation` is a rival of is run from `city`, which has no room for it then. */
const isRivalsSeat = (city, corporation, game) => game
    .extension(FoundedCorporation_1.foundedCorporations)
    .some((other) => other.headquarters() === city &&
    (0, corporationTable_1.isRival)(corporation, (0, corporationTable_1.corporationCalled)(other.name())));
exports.isRivalsSeat = isRivalsSeat;
/** Whether `corporation` could open a branch in `city`: not beside one it's a rival of that's run from there. */
const mayOpenIn = (city, corporation, game) => !city.destroyed() &&
    !(0, exports.corporationsIn)(city, game).includes(corporation) &&
    (0, exports.isLetIn)(city.player(), corporation, game) &&
    !(0, exports.isRivalsSeat)(city, corporation, game) &&
    (0, exports.suppliesIn)(city, corporation, game) > 0;
exports.mayOpenIn = mayOpenIn;
/** `corporation`, which has been founded, opens a branch in `city`, and any that it's a rival of closes theirs. */
const openIn = (city, corporation, game) => {
    const all = game.extension(FoundedCorporation_1.foundedCorporations), founded = all.called(corporation.key);
    if (founded === null || founded.has(city)) {
        return;
    }
    const closed = all
        .inCity(city)
        .filter((other) => (0, corporationTable_1.isRival)(corporation, (0, corporationTable_1.corporationCalled)(other.name())));
    closed.forEach((other) => other.close(city));
    founded.open(city);
    (0, settle_1.settle)(city, game);
    game.engine.emit('corporation:spread', city, founded, closed);
};
exports.openIn = openIn;
exports.default = exports.corporationsIn;
//# sourceMappingURL=corporations.js.map