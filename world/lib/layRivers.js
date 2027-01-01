"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.runAlong = exports.layRivers = void 0;
const onTile_1 = require("./onTile");
const TerrainFeatures_1 = require("../TerrainFeatures");
const defines_1 = require("../../tables/defines");
const freshWater_1 = require("./freshWater");
const opposite = {
    n: 's',
    e: 'w',
    s: 'n',
    w: 'e',
};
/** The steps from `corner` along each of the edges that meet there. */
const stepsFrom = (corner) => {
    const north = corner.neighbour('n'), east = corner.neighbour('e'), south = corner.neighbour('s'), west = corner.neighbour('w');
    return [
        ...(east === null ? [] : [{ to: east, tile: corner, edge: 'n' }]),
        ...(south === null
            ? []
            : [{ to: south, tile: corner, edge: 'w' }]),
        ...(west === null ? [] : [{ to: west, tile: west, edge: 'n' }]),
        ...(north === null ? [] : [{ to: north, tile: north, edge: 'w' }]),
    ];
};
/** The tiles that meet at `corner`. */
const around = (corner) => [
    corner,
    corner.neighbour('n'),
    corner.neighbour('w'),
    corner.neighbour('nw'),
].filter((tile) => tile !== null);
const shuffled = (items, random) => items
    .map((item) => [random(), item])
    .sort(([a], [b]) => a - b)
    .map(([, item]) => item);
// How much harder it is for water to pass a corner for what's around it, and for no reason at all, so that it winds.
const HILL = 2, PEAK = 5, WINDING = 4;
/**
 * The way down to the sea from each corner: the step that costs least to go on by, over low ground rather than high. So
 *  rivers from either side of a valley come together in it.
 */
const waysDown = (corners, terrainFeatureRegistry, randomNumberGenerator) => {
    var _a;
    const cost = new Map(corners.map((corner) => [
        corner,
        around(corner).reduce((total, tile) => total +
            ((0, onTile_1.isPeak)(tile)
                ? PEAK
                : (0, onTile_1.isHill)(tile, terrainFeatureRegistry)
                    ? HILL
                    : 0), 1 + Math.floor(randomNumberGenerator() * WINDING)),
    ])), down = new Map(), settled = new Set(), 
    // Those reached for each cost so far, as every cost is a small whole number.
    reached = [
        corners.filter((corner) => around(corner).some((tile) => tile.isWater() && !(0, freshWater_1.isLake)(tile))),
    ], least = new Map(reached[0].map((corner) => [corner, 0]));
    for (let total = 0; total < reached.length; total++) {
        for (const corner of (_a = reached[total]) !== null && _a !== void 0 ? _a : []) {
            if (settled.has(corner)) {
                continue;
            }
            settled.add(corner);
            stepsFrom(corner).forEach(({ to, tile, edge }) => {
                var _a, _b;
                const further = total + cost.get(to);
                if (further < ((_a = least.get(to)) !== null && _a !== void 0 ? _a : Infinity)) {
                    least.set(to, further);
                    down.set(to, { to: corner, tile, edge });
                    ((_b = reached[further]) !== null && _b !== void 0 ? _b : (reached[further] = [])).push(to);
                }
            });
        }
    }
    return down;
};
/**
 * Lays `world`'s rivers. Where they rise is the game's: first by every hill and Peak with no fresh water or sea too near,
 *  then by some of the other land away from the sea, and then, for a continent that hasn't had an edge for so many of
 *  its tiles, nearer than that. Each goes the easiest way to the sea until it's there, or comes to a lake or another
 *  river. Returns each of them.
 */
const layRivers = (world, terrainFeatureRegistry, randomNumberGenerator) => {
    if (world.topologyId() !== 'square') {
        return [];
    }
    const tiles = world.entries(), down = waysDown(tiles, terrainFeatureRegistry, randomNumberGenerator), rivered = new Set(), rivers = [], atWater = (corner) => around(corner).some((tile) => tile.isWater()), continents = new Map(), near = (tile, range, is) => tile.getSurroundingArea(range).entries().some(is), fresh = (tile) => (0, freshWater_1.hasFreshWater)(tile, terrainFeatureRegistry), high = (tile) => (0, onTile_1.isPeak)(tile) || (0, onTile_1.isHill)(tile, terrainFeatureRegistry), short = (tile) => {
        const { edges, tiles } = continents.get(tile);
        return edges < Math.floor(tiles / defines_1.defines.PLOTS_PER_RIVER_EDGE) + 1;
    }, 
    // Each corner of `tile`, by the tile it's named for.
    cornersOf = (tile) => [
        tile,
        tile.neighbour('e'),
        tile.neighbour('s'),
        tile.neighbour('se'),
    ].filter((corner) => corner !== null), rise = (tile) => {
        const inland = cornersOf(tile).filter((corner) => !atWater(corner)), source = inland[Math.floor(randomNumberGenerator() * inland.length)], river = [];
        let corner = source;
        while (corner !== undefined && !atWater(corner) && !rivered.has(corner)) {
            const step = down.get(corner);
            if (step === undefined) {
                return;
            }
            river.push(step);
            corner = step.to;
        }
        if (river.length === 0) {
            return;
        }
        [source, ...river.map(({ to }) => to)].forEach((crossing) => rivered.add(crossing));
        river.forEach(({ tile, edge }) => (0, exports.runAlong)(tile, edge, terrainFeatureRegistry));
        rivers.push({ source, steps: river });
        continents.get(tile).edges += river.length;
    };
    tiles.forEach((start) => {
        if (start.isWater() || continents.has(start)) {
            return;
        }
        const continent = { tiles: 0, edges: 0 }, land = new Set([start]);
        for (const tile of land) {
            continents.set(tile, continent);
            tile
                .getNeighbours()
                .filter((beside) => beside.isLand())
                .forEach((beside) => land.add(beside));
        }
        continent.tiles = land.size;
    });
    const land = tiles.filter((tile) => tile.isLand());
    [
        [1, high],
        [1, (tile) => !tile.isCoast() && randomNumberGenerator() * 8 < 1],
        [2, (tile) => high(tile) && short(tile)],
        [2, short],
    ].forEach(([nearer, mayRise]) => shuffled(land, randomNumberGenerator).forEach((tile) => {
        if (mayRise(tile) &&
            !near(tile, defines_1.defines.RIVER_SOURCE_MIN_SEAWATER_RANGE / nearer, (other) => other.isWater()) &&
            !near(tile, defines_1.defines.RIVER_SOURCE_MIN_RIVER_RANGE / nearer, fresh)) {
            rise(tile);
        }
    }));
    return rivers;
};
exports.layRivers = layRivers;
/** Has a river run along `tile`'s `edge`: on both sides of it. */
const runAlong = (tile, edge, terrainFeatureRegistry) => [
    [tile, edge],
    [tile.neighbour(edge), opposite[edge]],
].forEach(([side, direction]) => {
    if (side === null) {
        return;
    }
    const river = terrainFeatureRegistry
        .getByTerrain(side.terrain())
        .find((feature) => feature instanceof TerrainFeatures_1.River);
    if (river) {
        river.addEdge(direction);
    }
    else {
        terrainFeatureRegistry.register(new TerrainFeatures_1.River(side.terrain(), [direction]));
    }
    side.clearYieldCache(null);
});
exports.runAlong = runAlong;
exports.default = exports.layRivers;
//# sourceMappingURL=layRivers.js.map