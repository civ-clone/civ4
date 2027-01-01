"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.improvementAdds = void 0;
const yield_1 = require("../../../world/Rules/Tile/yield");
const Yields_1 = require("../../../world/Yields");
const civics_1 = require("../../../civics/lib/civics");
const improvementTable_1 = require("../../improvementTable");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yield_1 = require("@civ-clone/core-world/Rules/Yield");
const advanceTable_1 = require("../../../science/advanceTable");
const irrigation_1 = require("../../lib/irrigation");
const onTile_1 = require("../../../world/lib/onTile");
const resourceOn_1 = require("../../../resources/lib/resourceOn");
/** What the improvement adds to `tile` for `player`: its own, and for a river, water, a road, what they know and a resource that they can see. */
const improvementAdds = (game, tile, { entry }, player) => {
    var _a, _b, _c, _d;
    const resource = (_a = (0, resourceOn_1.resourceKnownTo)(tile, player, game)) === null || _a === void 0 ? void 0 : _a.entry.key, road = game.tileImprovements
        .getByTile(tile)
        .map((other) => { var _a; return (_a = (0, improvementTable_1.knownRoute)(other)) === null || _a === void 0 ? void 0 : _a.entry.key; })
        .find((key) => key !== undefined), changes = [
        entry.yieldChanges,
        (0, onTile_1.isRiverSide)(tile, game.terrainFeatures)
            ? entry.riverSideYieldChange
            : undefined,
        entry.irrigatedYieldChange && (0, irrigation_1.hasIrrigation)(game, tile)
            ? entry.irrigatedYieldChange
            : undefined,
        ...((_b = entry.routeYieldChanges) !== null && _b !== void 0 ? _b : [])
            .filter(({ routeType }) => routeType === road)
            .map(({ routeYields }) => routeYields),
        ...((_c = entry.techYieldChanges) !== null && _c !== void 0 ? _c : [])
            .filter(({ prereqTech }) => player !== null &&
            game.playerResearch
                .getByPlayer(player)
                .completed((0, advanceTable_1.advanceOf)(prereqTech)))
            .map(({ techYields }) => techYields),
        ...(player === null
            ? []
            : (0, civics_1.civicsOf)(player, game).flatMap(({ improvementYieldChanges }) => (improvementYieldChanges !== null && improvementYieldChanges !== void 0 ? improvementYieldChanges : [])
                .filter(({ improvementType }) => improvementType === entry.key)
                .map(({ improvementYields }) => improvementYields))),
        ...((_d = entry.bonusTypeStructs) !== null && _d !== void 0 ? _d : [])
            .filter(({ bonusType }) => bonusType === resource)
            .map(({ yieldChanges }) => yieldChanges),
    ], total = (kind) => changes.reduce((sum, change) => { var _a; return sum + ((_a = change === null || change === void 0 ? void 0 : change[kind]) !== null && _a !== void 0 ? _a : 0); }, 0);
    return {
        food: total('food'),
        production: total('production'),
        commerce: total('commerce'),
    };
};
exports.improvementAdds = improvementAdds;
const getRules = (game) => [
    new Yield_1.Yield('civ4-improvements:tile/yield/improvement', new Effect_1.default((tile, player) => game.tileImprovements.getByTile(tile).flatMap((improvement) => {
        var _a, _b, _c, _d;
        const known = (0, improvementTable_1.knownImprovement)(improvement);
        if (known === null) {
            return [];
        }
        const { commerce, food, production } = (0, exports.improvementAdds)(game, tile, known, player);
        // Together they never make less than nothing: a Workshop on fallout has no food to take.
        const nature = Math.min(food, production, commerce) < 0
            ? (0, yield_1.natureOf)(tile, game.terrainFeatures, (_a = (0, resourceOn_1.resourceKnownTo)(tile, player, game)) === null || _a === void 0 ? void 0 : _a.entry.yieldChanges)
            : null;
        return [
            [Yields_1.Food, Math.max(food, -((_b = nature === null || nature === void 0 ? void 0 : nature.food) !== null && _b !== void 0 ? _b : 0))],
            [Yields_1.Production, Math.max(production, -((_c = nature === null || nature === void 0 ? void 0 : nature.production) !== null && _c !== void 0 ? _c : 0))],
            [Yields_1.Trade, Math.max(commerce, -((_d = nature === null || nature === void 0 ? void 0 : nature.commerce) !== null && _d !== void 0 ? _d : 0))],
        ]
            .filter(([, value]) => Math.abs(value) > 0)
            .map(([YieldType, value]) => new YieldType(value, improvement.constructor.name));
    }))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=yield.js.map