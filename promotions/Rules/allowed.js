"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const defines_1 = require("../../tables/defines");
const modifiers_1 = require("../../unit/lib/modifiers");
const PromotionAllowed_1 = require("@civ-clone/core-unit-promotion/Rules/PromotionAllowed");
const promotionTable_1 = require("../promotionTable");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const PromotionClass_1 = require("@civ-clone/core-unit-promotion/Rules/PromotionClass");
const unitTable_1 = require("../../unit/unitTable");
/**
 * Whether `known` is any use to `unit`, and so is one it follows from: a Machine Gun never attacks, and a ship with no
 *  shells to scatter scatters no more of them.
 */
const suits = (unit, known) => {
    var _a;
    const entry = (0, unitTable_1.unitEntry)(unit), { entry: promotion } = known, follows = (key) => suits(unit, promotionTable_1.promotionTable.find(({ entry }) => entry.key === key)), either = [
        promotion.promotionPrereqOr1,
        promotion.promotionPrereqOr2,
    ].filter((key) => key !== undefined);
    if (entry === null || ((_a = entry.freePromotions) === null || _a === void 0 ? void 0 : _a[promotion.key])) {
        return true;
    }
    return !((entry.onlyDefensive &&
        (promotion.cityAttack ||
            promotion.withdrawalChange ||
            promotion.collateralDamageChange ||
            promotion.blitz ||
            promotion.amphib ||
            promotion.river ||
            promotion.hillsAttack)) ||
        (entry.ignoreTerrainCost && promotion.moveDiscountChange) ||
        (entry.moves === 1 && promotion.blitz) ||
        (!(entry.collateralDamage &&
            entry.collateralDamageLimit &&
            entry.collateralDamageMaxUnits) &&
            promotion.collateralDamageChange) ||
        (!entry.interceptionProbability && promotion.interceptChange) ||
        (promotion.promotionPrereq !== undefined &&
            !follows(promotion.promotionPrereq)) ||
        (either.length > 0 && !either.some(follows)));
};
/** Whether `unit` isn't yet as good as any can be at what `known` is for. */
const hasRoom = (unit, { entry: promotion }, game) => {
    const entry = (0, unitTable_1.unitEntry)(unit);
    return [
        [
            'withdrawalChange',
            entry === null || entry === void 0 ? void 0 : entry.withdrawalProb,
            defines_1.defines.MAX_WITHDRAWAL_PROBABILITY,
        ],
        [
            'interceptChange',
            entry === null || entry === void 0 ? void 0 : entry.interceptionProbability,
            defines_1.defines.MAX_INTERCEPTION_PROBABILITY,
        ],
        [
            'evasionChange',
            entry === null || entry === void 0 ? void 0 : entry.evasionProbability,
            defines_1.defines.MAX_EVASION_PROBABILITY,
        ],
    ].every(([change, own = 0, most]) => !promotion[change] ||
        own + (0, modifiers_1.promoted)(unit, change, game) + promotion[change] <= most);
};
/**
 * Which promotions a unit may choose: those of its kind (Melee, Mounted…) that follow from what it has, once its player
 *  knows the advance for it. The one a Great General brings isn't chosen, and those that follow from it need it.
 */
const getRules = (game) => [
    new PromotionClass_1.default('civ4-promotions:unit/promotion-class', new Effect_1.default((UnitType) => { var _a, _b; return (_b = (_a = (0, unitTable_1.unitEntry)(UnitType)) === null || _a === void 0 ? void 0 : _a.combatType) !== null && _b !== void 0 ? _b : null; })),
    new PromotionAllowed_1.PromotionAllowed('civ4-promotions:unit/promotion-allowed', new Effect_1.default((PromotionType, unit) => {
        const known = promotionTable_1.promotionTable.find(({ promotion }) => promotion === PromotionType);
        if (known === undefined ||
            known.entry.leader ||
            (unit !== null &&
                !(suits(unit, known) && hasRoom(unit, known, game))) ||
            (known.advance !== null &&
                unit !== null &&
                !game.playerResearch
                    .getByPlayer(unit.player())
                    .completed(known.advance))) {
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