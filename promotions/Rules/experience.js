"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.battleExperience = void 0;
const numbers_1 = require("@civ-clone/base-unit-experience/numbers");
const experience_1 = require("@civ-clone/base-unit-experience/experience");
const barbarians_1 = require("../../unit/lib/barbarians");
const BattleFought_1 = require("@civ-clone/base-unit-action-attack/Rules/BattleFought");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const ExperienceModifier_1 = require("@civ-clone/base-unit-experience/Rules/ExperienceModifier");
const LevelThreshold_1 = require("@civ-clone/base-unit-experience/Rules/LevelThreshold");
const Retreated_1 = require("@civ-clone/base-unit-action-attack/Rules/Retreated");
const defines_1 = require("../../tables/defines");
const modifiers_1 = require("../../unit/lib/modifiers");
const traits_1 = require("../../civilizations/lib/traits");
const unitTable_1 = require("../../unit/unitTable");
const { ANIMAL_MAX_XP_VALUE, BARBARIAN_MAX_XP_VALUE, EXPERIENCE_FROM_WITHDRAWL, MAX_EXPERIENCE_PER_COMBAT, MIN_EXPERIENCE_PER_COMBAT, } = defines_1.defines;
/** What beating `loser` teaches, by the strengths the two fought at: more the stronger it was. */
const battleExperience = (loser, loserAttacked, loserStrength, winnerStrength) => {
    var _a;
    const entry = (0, unitTable_1.unitEntry)(loser), 
    // What whoever it attacks learns from it, or whoever attacks it.
    worth = (_a = (loserAttacked ? entry === null || entry === void 0 ? void 0 : entry.xpValueDefense : entry === null || entry === void 0 ? void 0 : entry.xpValueAttack)) !== null && _a !== void 0 ? _a : 0;
    return Math.min(MAX_EXPERIENCE_PER_COMBAT, Math.max(MIN_EXPERIENCE_PER_COMBAT, Math.floor((worth * loserStrength) / (winnerStrength || 1))));
};
exports.battleExperience = battleExperience;
/**
 * What units learn from fighting, and how much of it each level takes. Beasts have little to teach, and barbarians not
 *  much more: a unit that knows that much learns nothing from them.
 */
const getRules = (game) => [
    new BattleFought_1.default('civ4-promotions:unit/battle-fought/experience', new Criterion_1.default((winner) => !winner.destroyed()), new Effect_1.default((winner, loser, action, attack, defence) => {
        const attacked = action.unit() === loser;
        (0, experience_1.gainExperience)(winner, attacked
            ? (0, exports.battleExperience)(loser, true, attack, defence)
            : (0, exports.battleExperience)(loser, false, defence, attack), 'battle', (0, experience_1.experienceDependencies)(game), { other: loser });
    })),
    new Retreated_1.default('civ4-promotions:unit/retreated/experience', new Effect_1.default((unit, from) => {
        (0, experience_1.gainExperience)(unit, EXPERIENCE_FROM_WITHDRAWL, 'battle', (0, experience_1.experienceDependencies)(game), { other: from });
    })),
    new ExperienceModifier_1.default('civ4-promotions:unit/experience-modifier/promotions', new Effect_1.default((unit) => (0, modifiers_1.promoted)(unit, 'experiencePercent', game))),
    ...(0, numbers_1.experienceCapRules)({
        id: 'civ4-promotions:unit/experience-cap/animals',
        cap: ANIMAL_MAX_XP_VALUE,
        appliesTo: (unit, other) => (0, barbarians_1.isAnimal)(other),
    }),
    ...(0, numbers_1.experienceCapRules)({
        id: 'civ4-promotions:unit/experience-cap/barbarians',
        cap: BARBARIAN_MAX_XP_VALUE,
        appliesTo: (unit, other) => (0, barbarians_1.isBarbarianUnit)(other),
    }),
    // Sooner for a Charismatic leader's, in whole points.
    new LevelThreshold_1.default('civ4-promotions:unit/level-threshold', new Effect_1.default((unit, level) => {
        const needed = (0, numbers_1.squaredLevelThreshold)(level), modifier = (0, traits_1.traitTotal)(unit.player(), ({ levelExperienceModifier }) => levelExperienceModifier);
        return modifier === 0
            ? needed
            : needed + Math.floor((needed * modifier + 99) / 100);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=experience.js.map