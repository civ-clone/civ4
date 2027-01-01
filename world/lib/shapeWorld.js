"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.shapeFeatures = exports.shapeLand = exports.shapeWater = exports.ICE = exports.ICE_ROWS = exports.WOODED_HILLS = void 0;
const Terrains_1 = require("../Terrains");
const TerrainFeatures_1 = require("../TerrainFeatures");
const onTile_1 = require("./onTile");
const Forest_1 = require("@civ-clone/base-terrain-forest/Forest");
const Hills_1 = require("@civ-clone/base-terrain-hills/Hills");
const Jungle_1 = require("@civ-clone/base-terrain-jungle/Jungle");
const Swamp_1 = require("@civ-clone/base-terrain-swamp/Swamp");
const terrainTable_1 = require("../terrainTable");
/** The chance that a hill beside woods is wooded itself, and how much of the sea is ice in the rows at the top and bottom. A guess. */
exports.WOODED_HILLS = 0.4, exports.ICE_ROWS = 0.06, exports.ICE = 0.5;
const change = (tile, TerrainType) => {
    tile.setTerrain(new TerrainType());
    tile.clearYieldCache(null);
};
// How often the game puts `FeatureType` where it may be, of 1.
const appearance = (FeatureType) => {
    var _a, _b;
    return ((_b = (_a = terrainTable_1.featureTable.find(({ feature }) => feature === FeatureType)) === null || _a === void 0 ? void 0 : _a.entry.appearance) !== null && _b !== void 0 ? _b : 0) / 10000;
};
/** Has the sea beside the land Coast, and a lake all Coast: any the generator made Ocean. */
const shapeWater = (world) => world
    .filter((tile) => tile.terrain() instanceof Terrains_1.Ocean &&
    tile.getNeighbours().some((beside) => beside.isLand()))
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
/** What the rivers and the cold bring, once the rivers are there: Flood Plains, Oases and ice on the sea. */
const shapeFeatures = (world, terrainFeatureRegistry, randomNumberGenerator) => {
    const oases = new Set(), rows = Math.max(1, Math.round(world.height() * exports.ICE_ROWS)), add = (tile, FeatureType) => {
        terrainFeatureRegistry.register(new FeatureType(tile.terrain()));
        tile.clearYieldCache(null);
    };
    world.forEach((tile) => {
        if (tile.isWater()) {
            if (Math.min(tile.y(), world.height() - 1 - tile.y()) < rows &&
                randomNumberGenerator() < exports.ICE) {
                add(tile, TerrainFeatures_1.SeaIce);
            }
            return;
        }
        if (!(tile.terrain() instanceof Terrains_1.Desert) ||
            (0, onTile_1.isHill)(tile, terrainFeatureRegistry)) {
            return;
        }
        if ((0, onTile_1.isRiverSide)(tile, terrainFeatureRegistry)) {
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