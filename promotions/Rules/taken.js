"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.halfMend = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const PromotionTaken_1 = require("@civ-clone/core-unit-promotion/Rules/PromotionTaken");
/** Half of what ails `unit` is mended. */
const halfMend = (unit) => {
    if (unit.damage() > 0) {
        unit.setDamage(unit.damage() - Math.floor(unit.damage() / 2));
    }
};
exports.halfMend = halfMend;
/** A unit promoted is half mended by it. */
const getRules = () => [
    new PromotionTaken_1.default('civ4-promotions:unit/promotion-taken/mend', new Effect_1.default(exports.halfMend)),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=taken.js.map