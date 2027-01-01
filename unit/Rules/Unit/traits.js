"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.traitsOf = exports.TRAIT_RULE_PREFIX = void 0;
const Types_1 = require("../../Types");
const unitTable_1 = require("../../unitTable");
const UnitTraits_1 = require("@civ-clone/core-unit/Rules/UnitTraits");
const Carries_1 = require("@civ-clone/base-unit-trait-carries/Carries");
const DetectsSubmerged_1 = require("@civ-clone/base-unit-trait-detects-submerged/DetectsSubmerged");
const Detonates_1 = require("@civ-clone/base-unit-trait-detonates/Detonates");
const Fortifies_1 = require("@civ-clone/base-unit-trait-fortifies/Fortifies");
const FoundsCities_1 = require("@civ-clone/base-unit-trait-founds-cities/FoundsCities");
const IgnoresZoneOfControl_1 = require("@civ-clone/base-unit-trait-ignores-zone-of-control/IgnoresZoneOfControl");
const Interceptor_1 = require("@civ-clone/base-unit-trait-interceptor/Interceptor");
const NonCombatant_1 = require("@civ-clone/base-unit-trait-non-combatant/NonCombatant");
const Submerged_1 = require("@civ-clone/base-unit-trait-submerged/Submerged");
const Terraforms_1 = require("@civ-clone/base-unit-trait-terraforms/Terraforms");
/** The prefix of every trait declaration's id: `civ4-unit:unit/trait/<Unit>/<Trait>`. */
exports.TRAIT_RULE_PREFIX = 'civ4-unit:unit/trait';
const isLand = (unit) => unit.prototype instanceof Types_1.Land;
/** What `known`'s unit can do beyond what its domain (`Land`, `Naval`, `Air`) gives it. */
const traitsOf = ({ unit, entry }) => {
    var _a, _b;
    return [
        // Nothing stops a unit walking past an enemy here.
        IgnoresZoneOfControl_1.default,
        ...(isLand(unit) && entry.combat && !entry.noDefensiveBonus
            ? [Fortifies_1.default]
            : []),
        // One that only defends (a Machine Gun) never attacks or captures either.
        ...(((_b = (_a = entry.combat) !== null && _a !== void 0 ? _a : entry.airCombat) !== null && _b !== void 0 ? _b : 0) === 0 || entry.onlyDefensive
            ? [NonCombatant_1.default]
            : []),
        ...(entry.found ? [FoundsCities_1.default] : []),
        ...(entry.workRate ? [Terraforms_1.default] : []),
        ...(entry.nukeRange === undefined ? [] : [Detonates_1.default]),
        // A spy is hidden too, but from everybody but another spy, which is for its own rules.
        ...(entry.invisibleAs === undefined ? [] : [Submerged_1.default]),
        ...(entry.seesInvisibleAs === undefined ? [] : [DetectsSubmerged_1.default]),
        ...(entry.interceptionProbability !== undefined && entry.domain === 'Air'
            ? [Interceptor_1.default]
            : []),
        ...(entry.cargo === undefined
            ? []
            : [new Carries_1.default(entry.domainCargo === 'Air' ? Types_1.Air : Types_1.Land)]),
    ];
};
exports.traitsOf = traitsOf;
const getRules = () => unitTable_1.unitTable.flatMap((known) => (0, UnitTraits_1.unitTraits)(exports.TRAIT_RULE_PREFIX, known.unit, ...(0, exports.traitsOf)(known)));
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=traits.js.map