"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const terrainTable_1 = require("../../../world/terrainTable");
const CanFoundCity_1 = require("@civ-clone/core-city/Rules/CanFoundCity");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const apart_1 = require("../../../world/lib/apart");
const defines_1 = require("../../../tables/defines");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const getRules = ({ cities, landMasses, terrainFeatures, }) => [
    new CanFoundCity_1.default('civ4-city:tile/can-found-city/ground', new Effect_1.default((tile) => {
        const ground = (0, terrainTable_1.terrainEntry)(tile.terrain());
        return (tile.isLand() &&
            (ground === null || ground.found === true) &&
            !terrainFeatures
                .getByTerrain(tile.terrain())
                .map(terrainTable_1.featureEntry)
                .some((growing) => (growing === null || growing === void 0 ? void 0 : growing.noCity) || (growing === null || growing === void 0 ? void 0 : growing.impassable)));
    })),
    new CanFoundCity_1.default('civ4-city:tile/can-found-city/not-held-by-another', new Effect_1.default((tile, player) => [null, player].includes((0, TileOwner_1.holderOf)(tile)))),
    // Nobody's city is that near, but for one across the water.
    new CanFoundCity_1.default('civ4-city:tile/can-found-city/distance', new Effect_1.default((tile) => !cities.some((city) => !city.destroyed() &&
        (0, apart_1.apart)(tile, city.tile()).across <= defines_1.defines.MIN_CITY_RANGE &&
        landMasses.getByTile(tile) === landMasses.getByTile(city.tile())))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=can-found-city.js.map