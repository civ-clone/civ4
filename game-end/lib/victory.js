"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rulesAll = exports.bestAtTheEnd = exports.winsByCulture = exports.legendsOf = exports.dominates = exports.dominationOf = exports.dominationNeeds = exports.contenders = void 0;
const score_1 = require("../../score/lib/score");
const vassals_1 = require("../../vassals/lib/vassals");
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const cultureLevels_1 = require("../../tables/cultureLevels");
const currentWorld_1 = require("../../world/lib/currentWorld");
const calendar_1 = require("../../game-year/lib/calendar");
const cityCulture_1 = require("../../culture/lib/cityCulture");
const victories_1 = require("../../tables/victories");
const victory = (name) => victories_1.victories.find(({ key }) => key === name), cultural = victory('Cultural'), domination = victory('Domination'), legendary = cultureLevels_1.cultureLevels.findIndex(({ key }) => key === cultural.cityCulture);
/** Who could win: every civilization that's still in the game. */
const contenders = ({ players, rules, }) => (0, civilizations_1.default)(players.entries(), rules);
exports.contenders = contenders;
/** What somebody has to have to dominate the world, in percent: most of its land, and far more of its people than anybody else. */
const dominationNeeds = (game) => {
    const everybody = game.players
        .entries()
        .reduce((total, player) => total + (0, score_1.peopleOf)(player, game), 0), [, next = 0] = (0, exports.contenders)(game)
        .map((player) => (0, score_1.peopleCounted)(player, game))
        .sort((a, b) => b - a), 
    // All there have ever been, as the more there were the less each could come to have.
    began = (0, civilizations_1.default)(game.playerWorlds.entries().map((world) => world.player()), game.rules).length;
    return {
        land: Math.max(domination.landPercent - began * 2, domination.minLandPercent),
        people: everybody === 0
            ? 100
            : Math.min(100, Math.floor((next * 100) / everybody) +
                domination.populationPercentLead),
    };
};
exports.dominationNeeds = dominationNeeds;
/** What `player` has of each, in percent. */
const dominationOf = (player, game) => {
    var _a, _b;
    const everybody = game.players
        .entries()
        .reduce((total, each) => total + (0, score_1.peopleOf)(each, game), 0), land = (_b = (_a = (0, currentWorld_1.currentWorld)(game.landMasses)) === null || _a === void 0 ? void 0 : _a.entries().filter((tile) => tile.isLand()).length) !== null && _b !== void 0 ? _b : 0;
    return {
        land: (100 * (0, score_1.landCounted)(player, game)) / Math.max(1, land),
        people: (100 * (0, score_1.peopleCounted)(player, game)) / Math.max(1, everybody),
    };
};
exports.dominationOf = dominationOf;
const dominates = (player, game) => {
    const has = (0, exports.dominationOf)(player, game), needs = (0, exports.dominationNeeds)(game);
    return has.land >= needs.land && has.people >= needs.people;
};
exports.dominates = dominates;
/** How many of `player`'s cities are legends, of the three it takes to win. */
const legendsOf = (player, game) => game.cities
    .getByPlayer(player)
    .filter((city) => !city.destroyed() && (0, cityCulture_1.levelOf)(city, game) >= legendary)
    .length;
exports.legendsOf = legendsOf;
const winsByCulture = (player, game) => (0, exports.legendsOf)(player, game) >= cultural.numCultureCities;
exports.winsByCulture = winsByCulture;
/** Who has the best score once the last turn's been played, or nobody before that. */
const bestAtTheEnd = (turn, game) => {
    var _a, _b;
    return turn < calendar_1.gameTurns
        ? null
        : (_b = (_a = (0, exports.contenders)(game)
            .map((player) => [player, (0, score_1.runningScore)(player, game)])
            .sort(([, one], [, other]) => other - one)[0]) === null || _a === void 0 ? void 0 : _a[0]) !== null && _b !== void 0 ? _b : null;
};
exports.bestAtTheEnd = bestAtTheEnd;
/** Whether everybody else with a city left serves `player`, and somebody does. */
const rulesAll = (player, game) => {
    const others = (0, exports.contenders)(game).filter((other) => other !== player && game.cities.getByPlayer(other).length > 0);
    return (others.length > 0 &&
        others.every((other) => (0, vassals_1.masterOf)(other, game) === player));
};
exports.rulesAll = rulesAll;
//# sourceMappingURL=victory.js.map