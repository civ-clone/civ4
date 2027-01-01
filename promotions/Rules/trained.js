"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.teach = exports.taughtIn = void 0;
const greatPeopleTable_1 = require("../../great-people/greatPeopleTable");
const greatPeople_1 = require("@civ-clone/core-great-person/greatPeople");
const experience_1 = require("@civ-clone/base-unit-experience/experience");
const buildings_1 = require("../../buildings/lib/buildings");
const BulidingComplete_1 = require("@civ-clone/core-city-build/Rules/BulidingComplete");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const religions_1 = require("../../religion/lib/religions");
const civics_1 = require("../../civics/lib/civics");
const Unit_1 = require("@civ-clone/core-unit/Unit");
const promotions_1 = require("@civ-clone/core-unit-promotion/promotions");
const promotionTable_1 = require("../promotionTable");
const unitTable_1 = require("../../unit/unitTable");
/** What `city` teaches a unit as it trains it: by what's there and what its player has elsewhere. */
const taughtIn = (city, entry, game) => (0, buildings_1.workingIn)(city, game).reduce((total, { entry: building }) => {
    var _a, _b, _c, _d, _e, _f;
    return total +
        ((_a = building.experience) !== null && _a !== void 0 ? _a : 0) +
        ((_c = (_b = building.domainFreeExperiences) === null || _b === void 0 ? void 0 : _b[entry.domain]) !== null && _c !== void 0 ? _c : 0) +
        ((_f = (_d = building.unitCombatFreeExperiences) === null || _d === void 0 ? void 0 : _d[(_e = entry.combatType) !== null && _e !== void 0 ? _e : '']) !== null && _f !== void 0 ? _f : 0);
}, 0) +
    (0, buildings_1.workingFor)(city.player(), game).reduce((total, { entry: building }) => { var _a; return total + ((_a = building.globalExperience) !== null && _a !== void 0 ? _a : 0); }, 0) +
    (0, civics_1.civicTotal)(city.player(), ({ freeExperience }) => freeExperience, game) +
    ((0, religions_1.hasStateReligion)(city, game)
        ? (0, civics_1.civicTotal)(city.player(), ({ stateReligionFreeExperience }) => stateReligionFreeExperience, game)
        : 0) +
    // By those who've fought, and settled there to teach.
    greatPeopleTable_1.greatPeopleTable.reduce((total, { kind, settled }) => {
        var _a, _b;
        return total +
            ((_a = settled.experience) !== null && _a !== void 0 ? _a : 0) * ((_b = (0, greatPeople_1.joinedTo)(city, game)[kind.name]) !== null && _b !== void 0 ? _b : 0);
    }, 0);
exports.taughtIn = taughtIn;
/** Gives `unit` what it has from `city`, which has made it: no more than `most` says of what that teaches. */
const teach = (unit, city, game, most = (experience) => experience) => {
    const entry = (0, unitTable_1.unitEntry)(unit);
    if (entry === null) {
        return;
    }
    (0, experience_1.gainExperience)(unit, most((0, exports.taughtIn)(city, entry, game)), 'created', (0, experience_1.experienceDependencies)(game), { modified: false });
    (0, buildings_1.workingIn)(city, game).forEach(({ entry: { freePromotion } }) => {
        var _a;
        const known = promotionTable_1.promotionTable.find(({ entry }) => entry.key === freePromotion);
        if (known === null || known === void 0 ? void 0 : known.entry.unitCombats[(_a = entry.combatType) !== null && _a !== void 0 ? _a : '']) {
            (0, promotions_1.grantPromotion)(unit, known.promotion, 'building', {
                ruleRegistry: game.rules,
                unitImprovementRegistry: game.unitImprovements,
            });
        }
    });
};
exports.teach = teach;
/** What units have from the city they were trained in. */
const getRules = (game) => [
    new BulidingComplete_1.default('civ4-promotions:city/building-complete/taught', new Criterion_1.default((cityBuild, built) => built instanceof Unit_1.default && (0, unitTable_1.unitEntry)(built) !== null), new Effect_1.default((cityBuild, built) => (0, exports.teach)(built, cityBuild.city(), game))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=trained.js.map