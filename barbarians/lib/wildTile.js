"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.wildTile = exports.isNearAnybody = void 0;
const apart_1 = require("../../world/lib/apart");
const terrainTable_1 = require("../../world/terrainTable");
const onTile_1 = require("../../world/lib/onTile");
/** How many places are looked at before giving up, which on a small island is often. */
const TRIES = 100;
/** Whether any unit at all is within `range` of `tile`. */
const isNearAnybody = (tile, range, { units }) => [tile, ...tile.getSurroundingArea(range).entries()].some((near) => (0, apart_1.apart)(tile, near).across <= range && units.getByTile(near).length > 0);
exports.isNearAnybody = isNearAnybody;
/** Somewhere in `stretch` that nobody's watching and nobody's near, taken by chance, if one turns up. */
const wildTile = (world, stretch, range, watched, game, suits = () => true) => {
    for (let tried = 0; tried < TRIES; tried++) {
        const tile = world.get(Math.floor(game.rng() * world.width()), Math.floor(game.rng() * world.height()));
        if (stretch.tiles.has(tile) &&
            !watched.has(tile) &&
            !(0, onTile_1.isPeak)(tile) &&
            !game.terrainFeatures
                .getByTerrain(tile.terrain())
                .some((feature) => { var _a; return (_a = (0, terrainTable_1.featureEntry)(feature)) === null || _a === void 0 ? void 0 : _a.impassable; }) &&
            suits(tile) &&
            !(0, exports.isNearAnybody)(tile, range, game)) {
            return tile;
        }
    }
    return null;
};
exports.wildTile = wildTile;
exports.default = exports.wildTile;
//# sourceMappingURL=wildTile.js.map