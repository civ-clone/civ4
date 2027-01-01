"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.shapeFeatures = exports.shapeLand = exports.shapeWater = exports.addLakes = exports.fillLakes = exports.WOODED_HILLS = void 0;
const Terrains_1 = require("../Terrains");
const TerrainFeatures_1 = require("../TerrainFeatures");
const freshWater_1 = require("./freshWater");
const onTile_1 = require("./onTile");
const Forest_1 = require("@civ-clone/base-terrain-forest/Forest");
const Hills_1 = require("@civ-clone/base-terrain-hills/Hills");
const Jungle_1 = require("@civ-clone/base-terrain-jungle/Jungle");
const Swamp_1 = require("@civ-clone/base-terrain-swamp/Swamp");
const defines_1 = require("../../tables/defines");
const terrainTable_1 = require("../terrainTable");
/** The chance that a hill beside woods is wooded itself. A guess. */
exports.WOODED_HILLS = 0.4;
const change = (tile, TerrainType) => {
    tile.setTerrain(new TerrainType());
    tile.clearYieldCache(null);
};
// How often the game puts `FeatureType` where it may be, of 1.
const appearance = (FeatureType) => {
    var _a, _b;
    return ((_b = (_a = terrainTable_1.featureTable.find(({ feature }) => feature === FeatureType)) === null || _a === void 0 ? void 0 : _a.entry.appearance) !== null && _b !== void 0 ? _b : 0) / 10000;
};
/** Fills in the generator's lakes, as it makes far more than the game has: `addLakes` adds those. */
const fillLakes = (world) => world.entries()
    .filter(freshWater_1.isLake)
    .forEach((tile) => change(tile, Terrains_1.Grassland));
exports.fillLakes = fillLakes;
/** Makes a lake of some of the land away from any other water, as often as the game does. */
const addLakes = (world, terrainFeatureRegistry, randomNumberGenerator) => world.entries().forEach((tile) => {
    if (tile.isLand() &&
        !tile.isCoast() &&
        !(0, onTile_1.isOnRiver)(tile, terrainFeatureRegistry) &&
        randomNumberGenerator() * defines_1.defines.LAKE_PLOT_RAND < 1) {
        terrainFeatureRegistry.unregister(...terrainFeatureRegistry.getByTerrain(tile.terrain()));
        change(tile, Terrains_1.Coast);
    }
});
exports.addLakes = addLakes;
/** Has the sea beside the land Coast, and a lake all Coast: any the generator made Ocean. */
const shapeWater = (world) => world
    .filter((tile) => tile.terrain() instanceof Terrains_1.Ocean &&
    (tile.getNeighbours().some((beside) => beside.isLand()) || (0, freshWater_1.isLake)(tile)))
    .forEach((tile) => change(tile, Terrains_1.Coast));
exports.shapeWater = shapeWater;
/**
 * Makes the generator's hills and woods into ground with something over it. The ground is what most of the tiles around
 *  it are, of what the game lets that be on, so a wood in the north stands on Tundra.
 */
const shapeLand = (world, terrainFeatureRegistry, randomNumberGenerator) => {
    const // What the generator made, before any of it changes.
    made = new Map(world.entries().map((tile) => [tile, tile.terrain()])), beside = (tile, TerrainType) => tile
        .getNeighbours()
        .some((other) => made.get(other) instanceof TerrainType), 
    // The commonest of `grounds` around `tile`, as far out as it takes to find any, and the first where there's none.
    ground = (tile, grounds) => {
        for (const radius of [1, 2, 3]) {
            const around = tile.getSurroundingArea(radius).entries(), counts = grounds.map((TerrainType) => around.filter((other) => made.get(other) instanceof TerrainType)
                .length), most = Math.max(...counts);
            if (most > 0) {
                return grounds[counts.indexOf(most)];
            }
        }
        return grounds[0];
    }, put = (tile, TerrainType, ...FeatureTypes) => {
        change(tile, TerrainType);
        FeatureTypes.forEach((FeatureType) => terrainFeatureRegistry.register(new FeatureType(tile.terrain())));
    };
    made.forEach((terrain, tile) => {
        if (terrain instanceof Swamp_1.Swamp) {
            return put(tile, Terrains_1.Grassland);
        }
        if (terrain instanceof Jungle_1.Jungle) {
            return put(tile, Terrains_1.Grassland, TerrainFeatures_1.Jungle);
        }
        if (terrain instanceof Forest_1.Forest) {
            return put(tile, ground(tile, [Terrains_1.Grassland, Terrains_1.Plains, Terrains_1.Tundra]), TerrainFeatures_1.Forest);
        }
        if (terrain instanceof Hills_1.Hills) {
            const beneath = ground(tile, [Terrains_1.Grassland, Terrains_1.Plains, Terrains_1.Desert, Terrains_1.Tundra, Terrains_1.Ice]);
            put(tile, beneath, TerrainFeatures_1.Hill);
            const wood = [
                [Jungle_1.Jungle, TerrainFeatures_1.Jungle],
                [Forest_1.Forest, TerrainFeatures_1.Forest],
            ].find(([TerrainType, FeatureType]) => beside(tile, TerrainType) && (0, terrainTable_1.suits)(FeatureType, tile.terrain()));
            if (wood !== undefined && randomNumberGenerator() < exports.WOODED_HILLS) {
                terrainFeatureRegistry.register(new wood[1](tile.terrain()));
            }
        }
    });
};
exports.shapeLand = shapeLand;
/**
 * What the rivers bring once they're there, and the want of them: Flood Plains and Oases. There's no ice on the sea, as the
 *  game puts none on a world that goes round both ways, as these do: it would close seas off.
 */
const shapeFeatures = (world, terrainFeatureRegistry, randomNumberGenerator) => {
    const oases = new Set(), add = (tile, FeatureType) => {
        terrainFeatureRegistry.register(new FeatureType(tile.terrain()));
        tile.clearYieldCache(null);
    };
    world.forEach((tile) => {
        if (!(tile.terrain() instanceof Terrains_1.Desert) ||
            (0, onTile_1.isHill)(tile, terrainFeatureRegistry)) {
            return;
        }
        if ((0, onTile_1.isOnRiver)(tile, terrainFeatureRegistry)) {
            add(tile, TerrainFeatures_1.FloodPlains);
            return;
        }
        if (!tile
            .getNeighbours()
            .some((beside) => beside.isWater() || oases.has(beside)) &&
            randomNumberGenerator() < appearance(TerrainFeatures_1.Oasis)) {
            oases.add(tile);
            add(tile, TerrainFeatures_1.Oasis);
        }
    });
};
exports.shapeFeatures = shapeFeatures;
//# sourceMappingURL=shapeWorld.js.map