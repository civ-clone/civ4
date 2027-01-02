"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.runningScore = exports.totalScore = exports.scoreOf = exports.peopleCounted = exports.landCounted = exports.peopleOf = exports.landOf = exports.TERMS = void 0;
const vassals_1 = require("../../vassals/lib/vassals");
const advanceTable_1 = require("../../science/advanceTable");
const buildingClasses_1 = require("../../tables/buildingClasses");
const buildings_1 = require("../../buildings/lib/buildings");
const civilizations_1 = require("../../tables/civilizations");
const currentWorld_1 = require("../../world/lib/currentWorld");
const defines_1 = require("../../tables/defines");
const eras_1 = require("../../tables/eras");
const terrainTable_1 = require("../../world/terrainTable");
const calendar_1 = require("../../game-year/lib/calendar");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const isDefeated_1 = require("@civ-clone/base-player/lib/isDefeated");
const level_1 = require("../../difficulty/level");
const difficulties_1 = require("../../tables/difficulties");
const yield_1 = require("../../world/Rules/Tile/yield");
/** What a score is made of. */
exports.TERMS = ['citizens', 'land', 'advances', 'wonders'];
/** What each wonder counts for, and the most a citizen eats. */
const WONDER = 5, CITY_TILES = 21;
const FACTORS = {
    citizens: defines_1.defines.SCORE_POPULATION_FACTOR,
    land: defines_1.defines.SCORE_LAND_FACTOR,
    advances: defines_1.defines.SCORE_TECH_FACTOR,
    wonders: defines_1.defines.SCORE_WONDER_FACTOR,
};
const isWonder = ({ maxGlobalInstances, maxPlayerInstances, }) => maxGlobalInstances !== undefined || maxPlayerInstances !== undefined;
const sum = (values) => values.reduce((total, value) => total + value, 0);
/** What everybody's taken to have at the start, so that nobody does well by stopping there: every advance that any begins with. */
const first = {
    citizens: eras_1.eras[0].startingUnitMultiplier,
    land: eras_1.eras[0].startingUnitMultiplier * CITY_TILES,
    advances: sum(advanceTable_1.advanceTable
        .filter(({ entry }) => civilizations_1.civilizations.some(({ freeTechs }) => freeTechs === null || freeTechs === void 0 ? void 0 : freeTechs[entry.key]))
        .map(({ era }) => era + 1)),
    wonders: 0,
};
/** The most food there is to be had from `tile` as it lies, whether or not what grows there is cleared. */
const mostFood = (tile, { terrainFeatures }) => (0, yield_1.natureOf)(tile, terrainFeatures).food +
    Math.max(0, -sum(terrainFeatures
        .getByTerrain(tile.terrain())
        .map((feature) => { var _a, _b, _c; return (_c = (_b = (_a = (0, terrainTable_1.featureEntry)(feature)) === null || _a === void 0 ? void 0 : _a.yieldChanges) === null || _b === void 0 ? void 0 : _b.food) !== null && _c !== void 0 ? _c : 0; })));
const mosts = new WeakMap();
/** All there is in the world of each: who has it all has the whole of that part of a score. */
const mostIn = (world, game) => {
    const known = mosts.get(world);
    if (known !== undefined) {
        return known;
    }
    const tiles = world.entries(), most = {
        citizens: Math.floor(sum(tiles
            .filter((tile) => tile.isLand() ||
            tile.getNeighbours().some((beside) => beside.isLand()))
            .map((tile) => mostFood(tile, game))) / defines_1.defines.FOOD_CONSUMPTION_PER_POPULATION),
        land: tiles.filter((tile) => tile.isLand()).length,
        advances: sum(advanceTable_1.advanceTable.map(({ era }) => era + 1)),
        wonders: buildingClasses_1.buildingClasses.filter(isWonder).length * WONDER,
    };
    mosts.set(world, most);
    return most;
};
/** How many tiles of land `player` holds. */
const landOf = (player, { cities }) => sum(cities
    .getByPlayer(player)
    .map((city) => { var _a; return ((_a = (0, TileOwner_1.heldBy)(city)) !== null && _a !== void 0 ? _a : []).filter((tile) => tile.isLand()).length; }));
exports.landOf = landOf;
/** And how many people. */
const peopleOf = (player, { cities, cityGrowth }) => sum(cities
    .getByPlayer(player)
    .filter((city) => !city.destroyed())
    .map((city) => cityGrowth.getByCity(city).size()));
exports.peopleOf = peopleOf;
/** The same as they count to a score, or to having most of the world: half of a vassal's are whoever's they serve. */
const landCounted = (player, game) => (0, vassals_1.sharedWithMaster)(player, (each) => (0, exports.landOf)(each, game), game);
exports.landCounted = landCounted;
const peopleCounted = (player, game) => (0, vassals_1.sharedWithMaster)(player, (each) => (0, exports.peopleOf)(each, game), game);
exports.peopleCounted = peopleCounted;
/** What `player` has of each. */
const amountsOf = (player, game) => ({
    citizens: (0, exports.peopleCounted)(player, game),
    land: (0, exports.landCounted)(player, game),
    advances: sum(game.playerResearch
        .getByPlayer(player)
        .complete()
        .map((advance) => { var _a, _b; return ((_b = (_a = (0, advanceTable_1.knownAdvance)(advance.sourceClass())) === null || _a === void 0 ? void 0 : _a.era) !== null && _b !== void 0 ? _b : 0) + 1; })),
    wonders: game.cities
        .getByPlayer(player)
        .flatMap((city) => (0, buildings_1.buildingsIn)(city, game))
        .filter(({ kind }) => isWonder(kind)).length * WONDER,
});
/**
 * Each part of `player`'s score, by the share they have of all there is. Once the game's over it's worth more the harder
 *  it was, and whoever won has their share counted of what there'd usually be by then, so the sooner the better. With
 *  `result` `null` it's as it stands, as if the game were still on. Nobody who's out has any.
 */
const scoreOf = (player, game, result = game.gameResult.get()) => {
    const world = (0, currentWorld_1.currentWorld)(game.landMasses);
    if (world === null ||
        (0, isDefeated_1.default)(player, game.cities, game.units, null, () => true)) {
        return { citizens: 0, land: 0, advances: 0, wonders: 0 };
    }
    const most = mostIn(world, game), amounts = amountsOf(player, game), handicap = result === null
        ? 100
        : 100 +
            defines_1.defines.SCORE_HANDICAP_PERCENT_OFFSET +
            difficulties_1.difficulties.indexOf((0, level_1.levelNumbers)(game.difficulty)) *
                defines_1.defines.SCORE_HANDICAP_PERCENT_PER, isWinner = result !== null && result.winner() === player;
    return exports.TERMS.reduce((score, term) => {
        const begun = first[term], 
        // By somebody who's won, how far along the game was.
        along = isWinner ? result.turn() / calendar_1.gameTurns : 1, all = !isWinner
            ? most[term]
            : begun === 0
                ? most[term] * along
                : begun * Math.pow(Math.floor(most[term] / begun), along);
        score[term] = Math.floor((Math.floor((all === 0 ? 1 : amounts[term] / all) * FACTORS[term]) *
            handicap) /
            100);
        return score;
    }, { citizens: 0, land: 0, advances: 0, wonders: 0 });
};
exports.scoreOf = scoreOf;
/** All of it together. */
const totalScore = (player, game) => sum(Object.values((0, exports.scoreOf)(player, game)));
exports.totalScore = totalScore;
/** And as it stands, which is what players are ranked by, whether or not the game's been won. */
const runningScore = (player, game) => sum(Object.values((0, exports.scoreOf)(player, game, null)));
exports.runningScore = runningScore;
exports.default = exports.scoreOf;
//# sourceMappingURL=score.js.map