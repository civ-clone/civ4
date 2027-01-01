"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const PromotionAllowed_1 = require("@civ-clone/core-unit-promotion/Rules/PromotionAllowed");
const promotionTable_1 = require("../promotionTable");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const PromotionClass_1 = require("@civ-clone/core-unit-promotion/Rules/PromotionClass");
const unitTable_1 = require("../../unit/unitTable");
/**
 * Which promotions a unit may choose: those of its kind (Melee, Mounted…) that follow from what it has, once its player
 *  knows the advance for it. The one a Great General brings isn't chosen, and those that follow from it need it.
 */
const getRules = ({ playerResearch, }) => [
    new PromotionClass_1.default('civ4-promotions:unit/promotion-class', new Effect_1.default((UnitType) => { var _a, _b; return (_b = (_a = (0, unitTable_1.unitEntry)(UnitType)) === null || _a === void 0 ? void 0 : _a.combatType) !== null && _b !== void 0 ? _b : null; })),
    new PromotionAllowed_1.PromotionAllowed('civ4-promotions:unit/promotion-allowed', new Effect_1.default((PromotionType, unit) => {
        const known = promotionTable_1.promotionTable.find(({ promotion }) => promotion === PromotionType);
        if (known === undefined ||
            known.entry.leader ||
            (known.advance !== null &&
                unit !== null &&
                !playerResearch.getByPlayer(unit.player()).completed(known.advance))) {
            return undefined;
        }
        const { promotionPrereq, promotionPrereqOr1, promotionPrereqOr2 } = known.entry, either = [promotionPrereqOr1, promotionPrereqOr2].flatMap((key) => key === undefined ? [] : (0, promotionTable_1.promotionOf)(key));
        return {
            classes: Object.keys(known.entry.unitCombats),
            needs: [
                ...(promotionPrereq === undefined
                    ? []
                    : [(0, promotionTable_1.promotionOf)(promotionPrereq)]),
                ...(either.length === 0 ? [] : [either]),
            ],
        };
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=allowed.js.map