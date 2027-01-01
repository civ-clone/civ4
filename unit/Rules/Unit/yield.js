"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.baseStats = void 0;
const onTile_1 = require("../../../world/lib/onTile");
const Yield_1 = require("@civ-clone/core-unit/Rules/Yield");
const unitTable_1 = require("../../unitTable");
const Yields_1 = require("@civ-clone/core-unit/Yields");
const Yields_2 = require("@civ-clone/core-unit-transport/Yields");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const modifiers_1 = require("../../lib/modifiers");
/** How far every unit sees, in tiles, before its promotions. */
const SIGHT = 1;
/** How much further one on a hill does, over what's lower. */
const FROM_A_HILL = 1;
/**
 * A unit has one strength, which it attacks and defends at: nothing for one that only defends, or the other way about
 *  for what never fights.
 */
const baseStats = ({ entry: { airCombat, combat = airCombat !== null && airCombat !== void 0 ? airCombat : 0, moves, onlyDefensive }, }) => [onlyDefensive ? 0 : combat, combat, moves, SIGHT];
exports.baseStats = baseStats;
const getRules = (game) => [
    ...unitTable_1.unitTable.flatMap((known) => (0, Yield_1.unitYield)(known.unit, ...(0, exports.baseStats)(known))),
    ...unitTable_1.unitTable
        .filter(({ entry }) => entry.cargo !== undefined)
        .map(({ unit: UnitType, entry }) => new Yield_1.Yield(`civ4-unit:unit/yield/capacity/${entry.key}`, new Criterion_1.default((unit, unitYield) => unitYield instanceof Yields_2.Capacity && unit instanceof UnitType), new Effect_1.default((unit, unitYield) => unitYield.set(entry.cargo)))),
    // Everybody takes up as much room.
    new Yield_1.Yield('civ4-unit:unit/yield/cargo-weight', new Criterion_1.default((unit, unitYield) => unitYield instanceof Yields_2.CargoWeight), new Effect_1.default((unit, unitYield) => unitYield.set(game.transports.getByTransport(unit).length))),
    new Yield_1.Yield('civ4-unit:unit/yield/movement/promotions', new Criterion_1.default((unit, unitYield) => unitYield instanceof Yields_1.Movement), new Effect_1.default((unit, unitYield) => unitYield.add((0, modifiers_1.promoted)(unit, 'movesChange', game), 'promotions'))),
    new Yield_1.Yield('civ4-unit:unit/yield/visibility/promotions', new Criterion_1.default((unit, unitYield) => unitYield instanceof Yields_1.Visibility), new Effect_1.default((unit, unitYield) => unitYield.add((0, modifiers_1.promoted)(unit, 'visibilityChange', game), 'promotions'))),
    new Yield_1.Yield('civ4-unit:unit/yield/visibility/hill', new Criterion_1.default((unit, unitYield) => unitYield instanceof Yields_1.Visibility), new Criterion_1.default((unit) => (0, onTile_1.isHill)(unit.tile(), game.terrainFeatures) || (0, onTile_1.isPeak)(unit.tile())), new Effect_1.default((unit, unitYield) => unitYield.add(FROM_A_HILL, 'hill'))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=yield.js.map