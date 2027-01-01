"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Types_1 = require("../../Types");
const CanStow_1 = require("@civ-clone/core-unit-transport/Rules/CanStow");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const unitTable_1 = require("../../unitTable");
/** What each ship carries, by the table: some only people, missiles or fighters. */
const getRules = () => [
    new CanStow_1.default('civ4-unit:unit/can-stow', new Criterion_1.default((transport) => { var _a; return ((_a = (0, unitTable_1.unitEntry)(transport)) === null || _a === void 0 ? void 0 : _a.cargo) !== undefined; }), new Effect_1.default((transport, unit) => {
        var _a;
        const { domainCargo, specialCargo } = (0, unitTable_1.unitEntry)(transport);
        return (unit instanceof (domainCargo === 'Air' ? Types_1.Air : Types_1.Land) &&
            (specialCargo === undefined ||
                ((_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.special) === specialCargo));
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=canStow.js.map