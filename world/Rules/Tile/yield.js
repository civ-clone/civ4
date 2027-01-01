"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.natureOf = void 0;
const Yields_1 = require("../../Yields");
const terrainTable_1 = require("../../terrainTable");
const onTile_1 = require("../../lib/onTile");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yield_1 = require("@civ-clone/core-world/Rules/Yield");
const freshWater_1 = require("../../lib/freshWater");
const yields_1 = require("../../../tables/yields");
const kinds = [
    ['food', Yields_1.Food],
    ['production', Yields_1.Production],
    ['commerce', Yields_1.Trade],
], changeOf = (kind, change) => { var _a, _b; return (_b = (_a = yields_1.yields.find(({ key }) => key.toLowerCase() === kind)) === null || _a === void 0 ? void 0 : _a[change]) !== null && _b !== void 0 ? _b : 0; };
/**
 * What `tile` makes before anybody works on it: its ground, a hill's and a lake's changes, what grows there and the river
 *  along it. Never less than nothing. Woods take the commerce of a river from the ground beneath them. Nobody works a
 *  Peak, whatever is there.
 */
const natureOf = (tile, terrainFeatureRegistry) => {
    const terrain = tile.terrain(), ground = (0, terrainTable_1.terrainEntry)(terrain), over = terrainFeatureRegistry
        .getByTerrain(terrain)
        .map(terrainTable_1.featureEntry)
        .filter((entry) => entry !== null)[0], hill = (0, onTile_1.isHill)(tile, terrainFeatureRegistry), lake = (0, freshWater_1.isLake)(tile), river = (0, onTile_1.isRiverSide)(tile, terrainFeatureRegistry), made = { food: 0, production: 0, commerce: 0 };
    if (ground === null || (0, onTile_1.isPeak)(tile)) {
        return made;
    }
    kinds.forEach(([kind]) => {
        var _a, _b, _c, _d, _e, _f;
        made[kind] = Math.max(0, ((_b = (_a = ground.yields) === null || _a === void 0 ? void 0 : _a[kind]) !== null && _b !== void 0 ? _b : 0) +
            (hill ? changeOf(kind, 'hillsChange') : 0) +
            (lake ? changeOf(kind, 'lakeChange') : 0) +
            ((_d = (_c = over === null || over === void 0 ? void 0 : over.yieldChanges) === null || _c === void 0 ? void 0 : _c[kind]) !== null && _d !== void 0 ? _d : 0) +
            (river && kind === 'commerce'
                ? (_f = (_e = (over ? over.riverYieldChange : ground.riverYieldChange)) === null || _e === void 0 ? void 0 : _e.commerce) !== null && _f !== void 0 ? _f : 0
                : 0));
    });
    return made;
};
exports.natureOf = natureOf;
const getRules = (terrainFeatureRegistry) => [
    new Yield_1.Yield('civ4-world:tile/yield/nature', new Effect_1.default((tile) => {
        const made = (0, exports.natureOf)(tile, terrainFeatureRegistry);
        return kinds
            .filter(([kind]) => made[kind] > 0)
            .map(([kind, YieldType]) => new YieldType(made[kind], tile.terrain().constructor.name));
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=yield.js.map