"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const PromotionTaken_1 = require("@civ-clone/core-unit-promotion/Rules/PromotionTaken");
/** A unit promoted is half mended by it. */
const getRules = () => [
    new PromotionTaken_1.default('civ4-promotions:unit/promotion-taken/mend', new Criterion_1.default((unit) => unit.damage() > 0), new Effect_1.default((unit) => unit.setDamage(unit.damage() - Math.floor(unit.damage() / 2)))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=taken.js.map