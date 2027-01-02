"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = exports.registerTraits = exports.leaderTraits = void 0;
// How each leader plays a computer player's turns: by what the table says of them, or for one from elsewhere what they're
//  good at.
const Traits_1 = require("@civ-clone/library-civilization/Traits");
const leaderTable_1 = require("../civilizations/leaderTable");
const advanceWorth_1 = require("./lib/advanceWorth");
const CityImprovement_1 = require("@civ-clone/core-city-improvement/CityImprovement");
const advanceTable_1 = require("../science/advanceTable");
const buildingTable_1 = require("../buildings/buildingTable");
const personalityRules_1 = require("@civ-clone/base-leader-personality/lib/personalityRules");
const registerPersonalities_1 = require("@civ-clone/base-leader-personality/registerPersonalities");
const unitTable_1 = require("../unit/unitTable");
/** One who goes to war with a chance in this many, or better, is quick to, and one in this many or worse slow. */
const QUICK = 50, SLOW = 300;
/** In how many of a hundred turns one's cities build units: a soldier, and one who isn't. */
const ARMED = 35, UNARMED = 20;
/** The side a leader takes on each of the three scales the shared computer players go by. */
const leaderTraits = ({ entry, traits }) => {
    var _a, _b;
    const has = (...names) => names.some((name) => traits.includes(name));
    return [
        (entry === null ? has('Aggressive') : ((_a = entry.maxWarRand) !== null && _a !== void 0 ? _a : 0) <= QUICK)
            ? Traits_1.Aggressive
            : entry !== null && ((_b = entry.maxWarRand) !== null && _b !== void 0 ? _b : 0) >= SLOW
                ? Traits_1.Friendly
                : Traits_1.NormalAggression,
        has('Imperialistic', 'Expansive')
            ? Traits_1.Expansionist
            : has('Philosophical', 'Industrious')
                ? Traits_1.Perfectionist
                : Traits_1.NormalDevelopment,
        (entry === null ? has('Protective') : entry.buildUnitProb >= ARMED)
            ? Traits_1.Militaristic
            : entry !== null && entry.buildUnitProb <= UNARMED
                ? Traits_1.Civilized
                : Traits_1.NormalMilitarism,
    ];
};
exports.leaderTraits = leaderTraits;
/** Has the computer players know each of `leaders` by them. */
const registerTraits = (game, leaders) => leaders.forEach((known) => game.traits.register(...(0, exports.leaderTraits)(known).map((TraitType) => new TraitType(known.leader))));
exports.registerTraits = registerTraits;
const isA = (Type, item) => Object.prototype.isPrototypeOf.call(Type, item);
const register = (game) => {
    (0, registerPersonalities_1.default)(game);
    (0, exports.registerTraits)(game, leaderTable_1.leaderTable);
    game.rules.register(...(0, personalityRules_1.personalityRules)('civ4-computer-player', {
        gradeOf: (AdvanceType, player) => (0, advanceWorth_1.advanceWorth)(AdvanceType, player, game),
        learningGradeOf: advanceWorth_1.learningWorth,
        isForScience: (item) => {
            var _a, _b, _c;
            return ((_c = (_b = (_a = (0, buildingTable_1.knownBuilding)(item)) === null || _a === void 0 ? void 0 : _a.entry.commerceModifiers) === null || _b === void 0 ? void 0 : _b.research) !== null && _c !== void 0 ? _c : 0) > 0;
        },
        isImprovement: (item) => {
            var _a;
            return isA(CityImprovement_1.default, item) &&
                ((_a = (0, buildingTable_1.knownBuilding)(item)) === null || _a === void 0 ? void 0 : _a.limit) === null;
        },
        isMilitary: (item) => { var _a, _b; return ((_b = (_a = (0, unitTable_1.knownUnit)(item)) === null || _a === void 0 ? void 0 : _a.entry.combat) !== null && _b !== void 0 ? _b : 0) > 0; },
        wantedAdvances: () => advanceTable_1.advanceTable
            .filter(({ entry }) => !entry.repeat)
            .map(({ advance }) => advance),
    }, game));
};
exports.register = register;
exports.default = exports.register;
//# sourceMappingURL=personality.js.map