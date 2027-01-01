"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.researchCost = exports.listPrice = exports.priceOf = void 0;
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const defines_1 = require("../../tables/defines");
const advanceTable_1 = require("../advanceTable");
const hasMet_1 = require("../../diplomacy/lib/hasMet");
const level_1 = require("../../difficulty/level");
const worldSize_1 = require("../../world/lib/worldSize");
/** What an advance the table doesn't have costs, one an add-on brings say: as much as the dearest. */
const dearest = Math.max(...advanceTable_1.advanceTable.map(({ cost }) => cost));
/**
 * The price in beakers. The more of the others know it, and the more ways the player has to it, the quicker it's
 *  learnt: the game adds that to each turn's research, and it comes off the price here, which is as many turns. So the
 *  price shown is what's left to find, and what each city brings is a whole number.
 */
const priceOf = ({ cost, rates, knownBy, civilizations, ways, }) => {
    const price = rates.reduce((price, rate) => Math.floor((price * rate) / 100), cost), quicker = 100 +
        Math.floor((defines_1.defines.TECH_COST_TOTAL_KNOWN_TEAM_MODIFIER * knownBy) /
            Math.max(civilizations, 1)) +
        defines_1.defines.TECH_COST_KNOWN_PREREQ_MODIFIER * ways;
    return Math.max(1, Math.ceil((price * 100) / quicker));
};
exports.priceOf = priceOf;
const ratesFor = (player, context) => [
    (0, level_1.levelOf)(player, context.difficulty, context.clients).researchPercent,
    (0, worldSize_1.worldSizeOf)(context.landMasses).researchPercent,
];
/** What `advance` would cost `player` with nobody and nothing to help them to it. */
const listPrice = (advance, player, context) => {
    var _a, _b;
    return (0, exports.priceOf)({
        cost: (_b = (_a = (0, advanceTable_1.knownAdvance)(advance)) === null || _a === void 0 ? void 0 : _a.cost) !== null && _b !== void 0 ? _b : dearest,
        rates: ratesFor(player, context),
        knownBy: 0,
        civilizations: 1,
        ways: 0,
    });
};
exports.listPrice = listPrice;
/** What `advance` costs `playerResearch`'s player now. */
const researchCost = (advance, playerResearch, context) => {
    var _a, _b;
    const player = playerResearch.player(), known = (0, advanceTable_1.knownAdvance)(advance), 
    // Not whoever an add-on keeps out of the contest, as its city states are.
    counted = (0, civilizations_1.default)(context.players.entries(), context.rules), knownBy = counted.filter((other) => 
    // One learnt again and again is never known, only had so many of.
    !advance.repeatable &&
        other !== player &&
        context.playerResearch.getByPlayer(other).completed(advance) &&
        (0, hasMet_1.hasMet)(player, other, context));
    return (0, exports.priceOf)({
        cost: (_a = known === null || known === void 0 ? void 0 : known.cost) !== null && _a !== void 0 ? _a : dearest,
        rates: ratesFor(player, context),
        knownBy: knownBy.length,
        civilizations: counted.length,
        ways: ((_b = known === null || known === void 0 ? void 0 : known.needsAny) !== null && _b !== void 0 ? _b : []).filter((way) => playerResearch.completed(way))
            .length,
    });
};
exports.researchCost = researchCost;
//# sourceMappingURL=cost.js.map