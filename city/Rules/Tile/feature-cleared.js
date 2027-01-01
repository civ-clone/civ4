"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.productionFrom = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const FeatureCleared_1 = require("../../../improvements/Rules/FeatureCleared");
const apart_1 = require("../../../world/lib/apart");
const builds_1 = require("../../../tables/builds");
const CityWorks_1 = require("../../CityWorks");
const defines_1 = require("../../../tables/defines");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
/** What each thing that can be cleared is worth, beside the city. */
const worth = new Map(builds_1.builds
    .flatMap(({ featureStructs = [] }) => featureStructs)
    .map(({ featureType, production = 0 }) => [
    featureType,
    production,
])
    .sort(([, a], [, b]) => a - b));
/** How much less it's worth with each tile beyond the second from the city. */
const LOST_BY_TILE = 5, NEAR = 2;
/** What a city `distance` away gets out of clearing `feature`, by who holds the land it's on. */
const productionFrom = (feature, distance, isOurs) => {
    var _a;
    const made = Math.floor(((((_a = worth.get(feature)) !== null && _a !== void 0 ? _a : 0) - Math.max(0, distance - NEAR) * LOST_BY_TILE) *
        defines_1.defines.BASE_FEATURE_PRODUCTION_PERCENT) /
        100);
    return Math.max(0, isOurs
        ? made
        : Math.floor((made * defines_1.defines.DIFFERENT_TEAM_FEATURE_PRODUCTION_PERCENT) / 100));
};
exports.productionFrom = productionFrom;
/** The wood goes to the city that works the tile, or else to the nearest of whoever cleared it. */
const getRules = (game) => [
    new FeatureCleared_1.default('civ4-city:tile/feature-cleared/production', new Effect_1.default((tile, feature, by) => {
        var _a, _b;
        if (by === null) {
            return;
        }
        const distanceOf = (city) => (0, apart_1.apart)(tile, city.tile()).distance, city = (_b = (_a = game.workedTiles.getByTile(tile)) === null || _a === void 0 ? void 0 : _a.city()) !== null && _b !== void 0 ? _b : [...game.cities.getByPlayer(by)].sort((a, b) => distanceOf(a) - distanceOf(b))[0];
        if (city === undefined) {
            return;
        }
        const made = (0, exports.productionFrom)(feature, distanceOf(city), (0, TileOwner_1.holderOf)(tile) === by);
        if (made > 0) {
            game.extension(CityWorks_1.cityWorks).forCity(city).addSpare(made);
        }
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=feature-cleared.js.map