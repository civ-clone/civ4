"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Created_1 = require("@civ-clone/core-unit/Rules/Created");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const promotions_1 = require("@civ-clone/core-unit-promotion/promotions");
const promotionTable_1 = require("../promotionTable");
const unitTable_1 = require("../../unit/unitTable");
/** What some units have from the start: a Woodsman's ways for a Gallic warrior, and so on. */
const getRules = ({ rules, unitImprovements, }) => [
    new Created_1.default('civ4-promotions:unit/created/free-promotions', new Effect_1.default((unit) => {
        var _a, _b;
        return Object.keys((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.freePromotions) !== null && _b !== void 0 ? _b : {}).forEach((key) => (0, promotions_1.grantPromotion)(unit, (0, promotionTable_1.promotionOf)(key), 'event', {
            ruleRegistry: rules,
            unitImprovementRegistry: unitImprovements,
        }));
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=created.js.map