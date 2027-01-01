"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.healRate = void 0;
const enemies_1 = require("../../../diplomacy/lib/enemies");
const defines_1 = require("../../../tables/defines");
const healingRules_1 = require("@civ-clone/base-unit-healing/lib/healingRules");
const fort_1 = require("../../../improvements/lib/fort");
const moves_1 = require("../../lib/moves");
const modifiers_1 = require("../../lib/modifiers");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
/** How much `unit` heals in a turn it rests where it is: by whose land it is, its promotions, and the best medic by. */
const healRate = (unit, game) => {
    const tile = unit.tile(), holder = (0, TileOwner_1.holderOf)(tile), own = holder === unit.player(), city = game.cities.getByTile(tile), 
    // A Fort is as good as a city. In an enemy's there's no rest.
    inCity = (0, fort_1.isCityTo)(tile, unit.player(), game) &&
        (city === null || !(0, enemies_1.areEnemies)(unit.player(), city.player(), game)), hostile = holder !== null && (0, enemies_1.areEnemies)(unit.player(), holder, game), friends = (at) => game.units
        .getByTile(at)
        .filter((friend) => friend.player() === unit.player()), care = [
        ...friends(tile).map((medic) => (0, modifiers_1.promoted)(medic, 'sameTileHealChange', game)),
        ...tile
            .getNeighbours()
            .filter((neighbour) => neighbour.isLand() === tile.isLand())
            .flatMap(friends)
            .map((medic) => (0, modifiers_1.promoted)(medic, 'adjacentTileHealChange', game)),
    ];
    return ((inCity
        ? defines_1.defines.CITY_HEAL_RATE +
            (own ? 0 : (0, modifiers_1.promoted)(unit, 'neutralHealChange', game))
        : own
            ? defines_1.defines.FRIENDLY_HEAL_RATE
            : hostile
                ? defines_1.defines.ENEMY_HEAL_RATE + (0, modifiers_1.promoted)(unit, 'enemyHealChange', game)
                : defines_1.defines.NEUTRAL_HEAL_RATE + (0, modifiers_1.promoted)(unit, 'neutralHealChange', game)) +
        Math.max(0, ...care));
};
exports.healRate = healRate;
/** A unit that did nothing last turn heals, and one that marches heals whatever it did. */
const getRules = (game) => (0, healingRules_1.default)({
    cityRegistry: game.cities,
    landMassRegistry: game.landMasses,
    ruleRegistry: game.rules,
    unitImprovementRegistry: game.unitImprovements,
    unitRegistry: game.units,
}, {
    prefix: 'civ4-unit',
    hitPointsPerStep: 1,
    restSteps: (unit) => (0, exports.healRate)(unit, game),
    inCityMultiplier: 1,
    countsAsMove: (unit, action) => (0, moves_1.isExertion)(action) && !(0, modifiers_1.isPromoted)(unit, 'alwaysHeal', game),
});
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=healing.js.map