"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.freePromotionsOf = void 0;
const Created_1 = require("@civ-clone/core-unit/Rules/Created");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const promotions_1 = require("@civ-clone/core-unit-promotion/promotions");
const promotionTable_1 = require("../promotionTable");
const traits_1 = require("../../civilizations/lib/traits");
const unitTable_1 = require("../../unit/unitTable");
/** What `unit` has for nothing: a Woodsman's ways for a Gallic warrior, and what its player's leader teaches its kind. */
const freePromotionsOf = (unit) => {
    var _a;
    const entry = (0, unitTable_1.unitEntry)(unit);
    return [
        ...new Set([
            ...Object.keys((_a = entry === null || entry === void 0 ? void 0 : entry.freePromotions) !== null && _a !== void 0 ? _a : {}),
            ...(0, traits_1.traitsOf)(unit.player()).flatMap(({ freePromotions, freePromotionUnitCombats }) => {
                var _a;
                return (freePromotionUnitCombats === null || freePromotionUnitCombats === void 0 ? void 0 : freePromotionUnitCombats[(_a = entry === null || entry === void 0 ? void 0 : entry.combatType) !== null && _a !== void 0 ? _a : ''])
                    ? Object.keys(freePromotions !== null && freePromotions !== void 0 ? freePromotions : {})
                    : [];
            }),
        ]),
    ];
};
exports.freePromotionsOf = freePromotionsOf;
/** What units have from the start. */
const getRules = ({ rules, unitImprovements, }) => [
    new Created_1.default('civ4-promotions:unit/created/free-promotions', new Effect_1.default((unit) => (0, exports.freePromotionsOf)(unit).forEach((key) => (0, promotions_1.grantPromotion)(unit, (0, promotionTable_1.promotionOf)(key), 'event', {
        ruleRegistry: rules,
        unitImprovementRegistry: unitImprovements,
    })))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=created.js.map