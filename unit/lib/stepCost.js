"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.stepCost = void 0;
const improvementTable_1 = require("../../improvements/improvementTable");
const onTile_1 = require("../../world/lib/onTile");
const modifiers_1 = require("./modifiers");
const Types_1 = require("../Types");
const defines_1 = require("../../tables/defines");
const canHave_1 = require("../../improvements/lib/canHave");
const territory_1 = require("./territory");
const promotionTable_1 = require("../../promotions/promotionTable");
const advanceTable_1 = require("../../science/advanceTable");
const terrainTable_1 = require("../../world/terrainTable");
const unitTable_1 = require("../unitTable");
const bridging = advanceTable_1.advanceTable
    .filter(({ entry }) => entry.bridgeBuilding)
    .map(({ advance }) => advance), knows = (player, advance, { playerResearch }) => playerResearch.getByPlayer(player).completed(advance);
// The road on `tile` that `unit` has the use of. An enemy's is no use but to those trained for it.
const routeFor = (unit, tile, game) => {
    var _a;
    const route = (_a = game.tileImprovements
        .getByTile(tile)
        .map(improvementTable_1.knownRoute)
        .find((known) => known !== null)) !== null && _a !== void 0 ? _a : null;
    return route !== null &&
        (0, territory_1.isEnemyLand)(tile, unit.player(), game) &&
        !(0, modifiers_1.isPromoted)(unit, 'enemyRoute', game)
        ? null
        : route;
};
/** What the ground costs: what grows there, or what it is, and more on a hill, but never more than all `unit` has in a turn. */
const groundCost = (unit, to, game) => {
    var _a, _b, _c;
    if ((_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.ignoreTerrainCost) {
        return 1;
    }
    const growing = (0, canHave_1.growingOn)(game, to), hill = (0, onTile_1.isHill)(to, game.terrainFeatures), rough = Math.max(1, (_c = (_b = (growing !== null && growing !== void 0 ? growing : (0, terrainTable_1.terrainEntry)(to.terrain()))) === null || _b === void 0 ? void 0 : _b.movement) !== null && _c !== void 0 ? _c : 1), cost = Math.max(1, rough +
        (hill ? defines_1.defines.HILLS_EXTRA_MOVEMENT : 0) -
        (0, modifiers_1.promoted)(unit, 'moveDiscountChange', game)), atHome = cost > 1 &&
        (0, promotionTable_1.promotionEntriesOf)(unit, game).some(({ featureDoubleMoves, hillsDoubleMove }) => (hill && hillsDoubleMove) ||
            (growing !== null && (featureDoubleMoves === null || featureDoubleMoves === void 0 ? void 0 : featureDoubleMoves[growing.key])));
    return Math.min(cost, unit.movement().value()) / (atHome ? 2 : 1);
};
/** What a step along a road costs, or `null` where there's none to follow: no further over a river until it's bridged. */
const routeCost = (unit, from, to, game) => {
    const ends = [to, from].map((tile) => routeFor(unit, tile, game));
    if (!ends.every((route) => route !== null) ||
        ((0, onTile_1.riverBetween)(from, to, game.terrainFeatures) &&
            !bridging.some((advance) => knows(unit.player(), advance, game)))) {
        return null;
    }
    const worst = (of) => Math.max(...ends.map(of)) / defines_1.defines.MOVE_DENOMINATOR;
    return Math.min(worst(({ entry }) => {
        var _a;
        return entry.movement +
            Object.entries((_a = entry.techMovementChanges) !== null && _a !== void 0 ? _a : {}).reduce((total, [advance, change]) => total +
                (knows(unit.player(), (0, advanceTable_1.advanceOf)(advance), game) ? change : 0), 0);
    }), 
    // However far it goes in a turn, a unit gets as far as any other by rail.
    worst(({ entry }) => entry.flatMovement * unit.movement().value()));
};
/** What it costs `unit` to go from `from` to `to`, beside it, in moves. */
const stepCost = (unit, from, to, game) => {
    var _a;
    return !(unit instanceof Types_1.Land) || to.isWater()
        ? 1
        : from.isWater()
            ? // Ashore, which takes the whole turn.
                unit.movement().value()
            : Math.min(groundCost(unit, to, game), (_a = routeCost(unit, from, to, game)) !== null && _a !== void 0 ? _a : Infinity);
};
exports.stepCost = stepCost;
exports.default = exports.stepCost;
//# sourceMappingURL=stepCost.js.map