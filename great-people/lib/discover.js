"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.discover = exports.discovered = exports.advanceFor = void 0;
const cost_1 = require("../../science/lib/cost");
const progress_1 = require("../../science/lib/progress");
const advanceTable_1 = require("../../science/advanceTable");
const unitTable_1 = require("../../unit/unitTable");
/** The advance that's most in `unit`'s line, of those its player could turn to next: nothing, if none is at all. */
const advanceFor = (unit, { playerResearch }) => {
    var _a, _b;
    const flavors = Object.entries((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.flavors) !== null && _b !== void 0 ? _b : {});
    return playerResearch
        .getByPlayer(unit.player())
        .available()
        .map((advance) => [
        advance,
        flavors.reduce((total, [flavor, weight]) => {
            var _a, _b, _c;
            return total +
                weight *
                    ((_c = (_b = (_a = (0, advanceTable_1.knownAdvance)(advance)) === null || _a === void 0 ? void 0 : _a.entry.flavors) === null || _b === void 0 ? void 0 : _b[flavor]) !== null && _c !== void 0 ? _c : 0);
        }, 0),
    ])
        .reduce((best, each) => (each[1] > best[1] ? each : best), [null, 0])[0];
};
exports.advanceFor = advanceFor;
const peopleOf = (player, { cities, cityGrowth }) => cities
    .getByPlayer(player)
    .filter((city) => !city.destroyed())
    .reduce((total, city) => total + cityGrowth.getByCity(city).size(), 0);
/** How much of `advance` `unit` would find out: the more, the more people its player has, but no more than there is to. */
const discovered = (unit, advance, game) => {
    var _a;
    const player = unit.player(), { baseDiscover = 0, discoverMultiplier = 0 } = (_a = (0, unitTable_1.unitEntry)(unit)) !== null && _a !== void 0 ? _a : {}, research = game.playerResearch.getByPlayer(player);
    // What others know of it, or what leads to it, is off the price here, so it's off what they find as well.
    return Math.min((0, progress_1.leftOf)(player, advance, game), Math.floor(((baseDiscover + discoverMultiplier * peopleOf(player, game)) *
        (0, cost_1.researchCost)(advance, research, game)) /
        (0, cost_1.listPrice)(advance, player, game)));
};
exports.discovered = discovered;
/** `unit` finds out what it can of `advance`, and is used up by it: nothing, if that's no longer what it would. */
const discover = (unit, advance, game) => {
    const amount = unit.destroyed() || (0, exports.advanceFor)(unit, game) !== advance
        ? 0
        : (0, exports.discovered)(unit, advance, game);
    if (amount <= 0) {
        return false;
    }
    const player = unit.player();
    unit.destroy();
    (0, progress_1.findOut)(player, advance, amount, game, 'GreatPerson');
    game.engine.emit('great-people:discovered', player, advance, amount);
    return true;
};
exports.discover = discover;
//# sourceMappingURL=discover.js.map