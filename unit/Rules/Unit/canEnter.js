"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const terrainTable_1 = require("../../../world/terrainTable");
const CanEnter_1 = require("@civ-clone/core-unit/Rules/CanEnter");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Types_1 = require("../../Types");
const Types_2 = require("@civ-clone/library-unit/Types");
const advanceTable_1 = require("../../../science/advanceTable");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const barbarians_1 = require("../../lib/barbarians");
const fort_1 = require("../../../improvements/lib/fort");
const animals_1 = require("../../lib/animals");
const onTile_1 = require("../../../world/lib/onTile");
const unitTable_1 = require("../../unitTable");
/** Where nobody can go, and where some can't until their player knows how. */
const getRules = (game) => [
    new CanEnter_1.default('civ4-unit:unit/can-enter/animal', new Criterion_1.default(barbarians_1.isAnimal), new Effect_1.default((unit, to) => (0, animals_1.isForAnimals)(to, game))),
    // Somewhere they can land: a city, a Fort, or a ship with room for them.
    new CanEnter_1.default('civ4-unit:unit/can-enter/aircraft', new Criterion_1.default((unit) => unit instanceof Types_1.Air), new Effect_1.default((unit, to) => (0, fort_1.isCityTo)(to, unit.player(), game) ||
        game.units
            .getByTile(to)
            .some((other) => other.player() === unit.player() &&
            other instanceof Types_2.NavalTransport &&
            other.hasCapacity() &&
            other.canStow(unit)))),
    new CanEnter_1.default('civ4-unit:unit/can-enter/impassable', new Criterion_1.default((unit, to) => (0, onTile_1.isPeak)(to) ||
        game.terrainFeatures
            .getByTerrain(to.terrain())
            .some((feature) => { var _a; return (_a = (0, terrainTable_1.featureEntry)(feature)) === null || _a === void 0 ? void 0 : _a.impassable; })), new Effect_1.default((unit) => { var _a; return ((_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.canMoveImpassable) === true; })),
    new CanEnter_1.default('civ4-unit:unit/can-enter/terrain', new Criterion_1.default((unit) => { var _a; return ((_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.terrainImpassables) !== undefined; }), new Effect_1.default((unit, to) => {
        var _a, _b, _c;
        const entry = (0, unitTable_1.unitEntry)(unit), ground = (_b = (_a = (0, terrainTable_1.terrainEntry)(to.terrain())) === null || _a === void 0 ? void 0 : _a.key) !== null && _b !== void 0 ? _b : '', advance = (_c = entry.terrainPassableTechs) === null || _c === void 0 ? void 0 : _c[ground];
        return (!entry.terrainImpassables[ground] ||
            // A ship is safe in waters that are its own player's.
            (unit instanceof Types_1.Naval && (0, TileOwner_1.holderOf)(to) === unit.player()) ||
            (advance !== undefined &&
                game.playerResearch
                    .getByPlayer(unit.player())
                    .completed((0, advanceTable_1.advanceOf)(advance))));
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=canEnter.js.map