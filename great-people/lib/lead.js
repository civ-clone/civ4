"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.lead = exports.ledBy = void 0;
const experience_1 = require("@civ-clone/base-unit-experience/experience");
const promotions_1 = require("@civ-clone/core-unit-promotion/promotions");
const taken_1 = require("../../promotions/Rules/taken");
const promotionTable_1 = require("../../promotions/promotionTable");
const unitTable_1 = require("../../unit/unitTable");
/** Those with `general` who learn from them: any of its player's who can take a promotion. */
const pupilsOf = (general, game) => game.units
    .getByTile(general.tile())
    .filter((unit) => unit !== general &&
    !unit.destroyed() &&
    unit.player() === general.player() &&
    (0, experience_1.canGainExperience)(unit, (0, experience_1.experienceDependencies)(game)));
/** Those with `general` whom they could lead, the strongest first: each has only one to lead them, ever. */
const ledBy = (general, game) => {
    var _a, _b;
    const key = (_a = (0, unitTable_1.unitEntry)(general)) === null || _a === void 0 ? void 0 : _a.leaderPromotion, promotion = (_b = promotionTable_1.promotionTable.find(({ entry }) => entry.key === key)) === null || _b === void 0 ? void 0 : _b.entry, worth = (unit) => { var _a, _b; return (_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.combat) !== null && _b !== void 0 ? _b : 0; }, learnt = (unit) => (0, experience_1.experienceOf)(unit, (0, experience_1.experienceDependencies)(game));
    return promotion === undefined
        ? []
        : pupilsOf(general, game)
            .filter((unit) => {
            var _a, _b;
            return promotion.unitCombats[(_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.combatType) !== null && _b !== void 0 ? _b : ''] &&
                !(0, promotionTable_1.promotionEntriesOf)(unit, game).some((each) => each.key === key);
        })
            .sort((a, b) => worth(b) - worth(a) || learnt(b) - learnt(a));
};
exports.ledBy = ledBy;
/** `general` leads `unit` from now on, and is no longer anybody of their own. Everybody with them learns from them. */
const lead = (general, unit, game) => {
    if (general.destroyed() || !(0, exports.ledBy)(general, game).includes(unit)) {
        return false;
    }
    const { leaderExperience = 0, leaderPromotion } = (0, unitTable_1.unitEntry)(general), pupils = pupilsOf(general, game), each = Math.floor(leaderExperience / pupils.length), over = leaderExperience % pupils.length;
    (0, promotions_1.grantPromotion)(unit, (0, promotionTable_1.promotionOf)(leaderPromotion), 'event', {
        ruleRegistry: game.rules,
        unitImprovementRegistry: game.unitImprovements,
    });
    (0, taken_1.halfMend)(unit);
    pupils.forEach((pupil, index) => (0, experience_1.gainExperience)(pupil, each + (index < over ? 1 : 0), 'event', (0, experience_1.experienceDependencies)(game), { modified: false }));
    general.destroy();
    game.engine.emit('great-people:led', general.player(), unit);
    return true;
};
exports.lead = lead;
//# sourceMappingURL=lead.js.map