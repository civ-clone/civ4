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
/** How many steps each corner is from a source in `from`, as far as `most`. */
const stepsAway = (from, most = Infinity) => {
    const away = new Map([...from].map((corner) => [corner, 0]));
    for (const [corner, distance] of away) {
        if (distance < most) {
            stepsFrom(corner)
                .filter(({ to }) => !away.has(to))
                .forEach(({ to }) => away.set(to, distance + 1));
        }
    }
    return away;
};
/**
 * Lays `world`'s rivers, as the game says how many: an edge for so many tiles of land, each river rising no nearer than
 *  so far from the sea and from another river. They rise by a Peak where they can, by a Hill otherwise, and anywhere
 *  after that. One runs ever nearer the sea, or as near, until it's there or meets another. Returns each river's steps.
 */
const layRivers = (world, terrainFeatureRegistry, randomNumberGenerator) => {
    if (world.topologyId() !== 'square') {
        return [];
    }
    const corners = world.entries(), land = corners.filter((tile) => tile.isLand()).length, wanted = Math.floor(land / defines_1.defines.PLOTS_PER_RIVER_EDGE), 
    // Corners at the water's edge, where a river ends, a lake's among them, and how far every other is from them.
    shore = new Set(corners.filter((corner) => around(corner).some((tile) => tile.isWater()))), toWater = stepsAway(shore), fromSea = stepsAway([...shore].filter((corner) => around(corner).some((tile) => tile.isWater() && !(0, freshWater_1.isLake)(tile))), defines_1.defines.RIVER_SOURCE_MIN_SEAWATER_RANGE), rivered = new Set(), rivers = [], shuffled = (items) => items
        .map((item) => [randomNumberGenerator(), item])
        .sort(([a], [b]) => a - b)
        .map(([, item]) => item), inland = corners.filter((corner) => !fromSea.has(corner) && !shore.has(corner)), height = (corner) => around(corner).some(onTile_1.isPeak)
        ? 2
        : around(corner).some((tile) => (0, onTile_1.isHill)(tile, terrainFeatureRegistry))
            ? 1
            : 0, sources = shuffled(inland)
        .map((corner) => [height(corner), corner])
        .sort(([a], [b]) => b - a)
        .map(([, corner]) => corner);
    let laid = 0;
    for (const source of sources) {
        if (laid >= wanted) {
            break;
        }
        if (rivered.size > 0 &&
            [
                ...stepsAway([source], defines_1.defines.RIVER_SOURCE_MIN_RIVER_RANGE).keys(),
            ].some((corner) => rivered.has(corner))) {
            continue;
        }
        const river = [], crossed = new Set([source]);
        let corner = source;
        while (!shore.has(corner) && !rivered.has(corner)) {
            const onward = stepsFrom(corner).filter(({ to }) => {
                var _a, _b;
                return !crossed.has(to) &&
                    ((_a = toWater.get(to)) !== null && _a !== void 0 ? _a : Infinity) <= ((_b = toWater.get(corner)) !== null && _b !== void 0 ? _b : Infinity);
            }), step = onward[Math.floor(randomNumberGenerator() * onward.length)];
            if (step === undefined) {
                break;
            }
            river.push(step);
            crossed.add(step.to);
            corner = step.to;
        }
        // It came to nothing: turned in on itself.
        if (!shore.has(corner) && !rivered.has(corner)) {
            continue;
        }
        crossed.forEach((crossing) => rivered.add(crossing));
        river.forEach(({ tile, edge }) => {
            (0, exports.runAlong)(tile, edge, terrainFeatureRegistry);
        });
        rivers.push(river);
        laid += river.length;
    }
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