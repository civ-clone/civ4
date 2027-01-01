"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const buildings_1 = require("../../../buildings/lib/buildings");
const City_1 = require("@civ-clone/core-city/City");
const CityTileYield_1 = require("@civ-clone/core-city/Rules/CityTileYield");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const terrainTable_1 = require("../../../world/terrainTable");
const onTile_1 = require("../../../world/lib/onTile");
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
const yieldTypes_1 = require("../../lib/yieldTypes");
const yields_1 = require("../../../tables/yields");
/** What a city's buildings, and its player's wonders, add to the tiles it works, and the least that its own tile makes. */
const getRules = (game) => [
    new CityTileYield_1.default('civ4-city:city/tile-yield/water', new Criterion_1.default((city, tile) => tile.isWater() &&
        !game.terrainFeatures
            .getByTerrain(tile.terrain())
            .some((feature) => { var _a; return (_a = (0, terrainTable_1.featureEntry)(feature)) === null || _a === void 0 ? void 0 : _a.impassable; })), new Effect_1.default((city, tile, yields) => {
        (0, buildings_1.workingIn)(city, game).forEach(({ building, entry }) => yields.push(...(0, yieldTypes_1.yieldsOf)(entry.seaPlotYieldChanges, building.name)));
        (0, buildings_1.workingFor)(city.player(), game).forEach(({ building, entry }) => yields.push(...(0, yieldTypes_1.yieldsOf)(entry.globalSeaPlotYieldChanges, building.name)));
    })),
    new CityTileYield_1.default('civ4-city:city/tile-yield/river', new Criterion_1.default((city, tile) => tile.isLand() && !(0, onTile_1.isPeak)(tile) && (0, onTile_1.isOnRiver)(tile, game.terrainFeatures)), new Effect_1.default((city, tile, yields) => (0, buildings_1.workingIn)(city, game).forEach(({ building, entry }) => yields.push(...(0, yieldTypes_1.yieldsOf)(entry.riverPlotYieldChanges, building.name))))),
    new CityTileYield_1.default('civ4-city:city/tile-yield/centre', new Priorities_1.Low(), new Criterion_1.default((city, tile) => tile === city.tile()), new Effect_1.default((city, tile, yields) => yields_1.yields.forEach(({ key, minCity }) => {
        const YieldType = yieldTypes_1.yieldTypes[key.toLowerCase()], short = minCity - (0, reduceYields_1.reduceYield)(yields, YieldType);
        if (short > 0) {
            yields.push(new YieldType(short, City_1.default.name));
        }
    }))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=city-tile-yield.js.map