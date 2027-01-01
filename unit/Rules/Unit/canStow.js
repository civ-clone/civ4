"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.takes = void 0;
const Types_1 = require("../../Types");
const CanStow_1 = require("@civ-clone/core-unit-transport/Rules/CanStow");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const unitTable_1 = require("../../unitTable");
/** Whether a ship of that kind takes `unit`: some take only people, missiles or fighters. */
const takes = ({ cargo, domainCargo, specialCargo }, unit) => {
    var _a;
    return cargo !== undefined &&
        unit instanceof (domainCargo === 'Air' ? Types_1.Air : Types_1.Land) &&
        (specialCargo === undefined || ((_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.special) === specialCargo);
};
exports.takes = takes;
/** What each ship carries, by the table. */
const getRules = () => [
    new CanStow_1.default('civ4-unit:unit/can-stow', new Criterion_1.default((transport) => { var _a; return ((_a = (0, unitTable_1.unitEntry)(transport)) === null || _a === void 0 ? void 0 : _a.cargo) !== undefined; }), new Effect_1.default((transport, unit) => (0, exports.takes)((0, unitTable_1.unitEntry)(transport), unit))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=canStow.js.map