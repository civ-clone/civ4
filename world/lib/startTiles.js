"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.startTileFor = exports.startingRange = exports.siteWorth = void 0;
const Yields_1 = require("../Yields");
const Terrains_1 = require("../Terrains");
const onTile_1 = require("./onTile");
const apart_1 = require("./apart");
const defines_1 = require("../../tables/defines");
const freshWater_1 = require("./freshWater");
const worldSize_1 = require("./worldSize");
const StartTileAllowed_1 = require("@civ-clone/core-world-generator/Rules/StartTileAllowed");
/** How many tiles a city works, its own among them. */
const CITY_TILES = 21;
/** What a tile's food, production and commerce are each worth to somebody choosing where to live. */
const WORTH = [
    [Yields_1.Food, 4],
    [Yields_1.Production, 3],
    [Yields_1.Trade, 1],
];
/** How much better, in percent, somewhere by the sea is, and by a river or a lake, and on a hill. */
const BY_SEA = 20, BY_FRESH_WATER = 20, ON_HILL = 5;
/** How much of what's around it poor ground is worth, in percent: somewhere to start once the good is taken. */
const POOR = 1;
const surveys = new WeakMap();
const surveyOf = (world, { terrainFeatures }) => {
    const known = surveys.get(world);
    if (known !== undefined) {
        return known;
    }
    const makes = new Map(world.entries().map((tile) => [tile, tile.score(null, WORTH)])), sites = new Map(), lands = world.landMasses().map((mass) => {
        const tiles = mass.tiles();
        tiles
            .filter((tile) => !(0, onTile_1.isPeak)(tile))
            .forEach((tile) => {
            const waters = tile.getNeighbours().filter((each) => each.isWater()), isGood = [Terrains_1.Grassland, Terrains_1.Plains].some((Ground) => tile.terrain() instanceof Ground), lake = waters.some((each) => (0, freshWater_1.isLake)(each)), around = tile
                .getSurroundingArea()
                .entries()
                .reduce((total, each) => total + makes.get(each), 0);
            sites.set(tile, 
            // Never quite nothing.
            ((around + 1) *
                (isGood ? 1 : POOR / 100) *
                (100 +
                    (waters.some((each) => !(0, freshWater_1.isLake)(each)) ? BY_SEA : 0) +
                    (lake || (0, onTile_1.isOnRiver)(tile, terrainFeatures)
                        ? BY_FRESH_WATER
                        : 0) +
                    ((0, onTile_1.isHill)(tile, terrainFeatures) ? ON_HILL : 0))) /
                100);
        });
        return {
            tiles,
            worth: tiles.reduce((total, tile) => total + makes.get(tile) + 1, 0),
        };
    }), survey = { lands, sites };
    surveys.set(world, survey);
    return survey;
};
/** How good a place for a city `tile` is by what's around it, before anything's been done to the land: next to nothing for poor ground. */
const siteWorth = (tile, game) => { var _a; return (_a = surveyOf(tile.map(), game).sites.get(tile)) !== null && _a !== void 0 ? _a : 0; };
exports.siteWorth = siteWorth;
/** How far apart people should start, by how much land there is for each of `players` to have a world's share of cities on. */
const startingRange = (world, players) => {
    const land = world.entries().filter((tile) => tile.isLand()).length, across = Math.max(Math.floor(world.width() / 2), Math.floor(world.height() / 2)), { targetNumCities } = (0, worldSize_1.nearestSize)(world.width() * world.height()), each = Math.floor(land / (targetNumCities * Math.max(1, players)));
    return Math.max(defines_1.defines.MIN_CIV_STARTING_DISTANCE, Math.floor((Math.floor(((across + 10) * defines_1.defines.STARTING_DISTANCE_PERCENT) / 100) *
        each) /
        CITY_TILES) + Math.min(Math.floor((world.landMasses().length + 1) / 2), players));
};
exports.startingRange = startingRange;
/**
 * Where the next player starts: on the land with the most to go round for those already `used` on it and one more, the
 *  best place there by what's around it and how far it is from everybody else. `undefined` when there's nowhere.
 */
const startTileFor = (world, used, game) => {
    const { lands, sites } = surveyOf(world, game), range = (0, exports.startingRange)(world, game.players.entries().length), free = (tile) => sites.has(tile) &&
        !used.includes(tile) &&
        game.goodyHuts.getByTile(tile) === null &&
        (0, StartTileAllowed_1.startTileAllowed)(tile, game.rules), bestOf = (tiles, worth) => tiles.reduce(([best, most], tile) => {
        const value = worth(tile);
        return value > most ? [tile, value] : [best, most];
    }, [undefined, -1])[0];
    return lands
        .map(({ tiles, worth }) => {
        const there = used.filter((tile) => tiles.includes(tile)).length + 1;
        return [
            tiles,
            (((worth / there) * Math.min(CITY_TILES + 1, tiles.length + 1)) /
                (CITY_TILES + 1)) *
                (there <= 2 ? 4 / 3 : 1),
        ];
    })
        .sort(([, one], [, other]) => other - one)
        .reduce((found, [tiles]) => found !== null && found !== void 0 ? found : bestOf(tiles.filter(free), (tile) => used.reduce((value, other) => value *
        Math.min(1, (0, apart_1.apart)(tile, other).across /
            range /
            (tiles.includes(other) ? 1 : 3 / 4)), sites.get(tile))), undefined);
};
exports.startTileFor = startTileFor;
exports.default = exports.startTileFor;
//# sourceMappingURL=startTiles.js.map