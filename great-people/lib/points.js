"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.greatPeoplePoints = exports.greatPeoplePercent = void 0;
const buildings_1 = require("../../buildings/lib/buildings");
const specialists_1 = require("../../city/lib/specialists");
const civics_1 = require("../../civics/lib/civics");
const defines_1 = require("../../tables/defines");
const goldenAge_1 = require("@civ-clone/base-golden-age/goldenAge");
const religions_1 = require("../../religion/lib/religions");
const greatPeopleTable_1 = require("../greatPeopleTable");
const specialistTable_1 = require("../../city/specialistTable");
const traits_1 = require("../../civilizations/lib/traits");
/** As what 100 becomes, how much faster `city` has great people than it would: by what's in it, its player's wonders, leader and civics, and the times. */
const greatPeoplePercent = (city, game) => {
    const player = city.player();
    return Math.max(0, [
        100,
        ...(0, buildings_1.workingIn)(city, game).map(({ entry }) => { var _a; return (_a = entry.greatPeopleRateModifier) !== null && _a !== void 0 ? _a : 0; }),
        ...(0, buildings_1.workingFor)(player, game).map(({ entry }) => { var _a; return (_a = entry.globalGreatPeopleRateModifier) !== null && _a !== void 0 ? _a : 0; }),
        (0, traits_1.traitTotal)(player, ({ greatPeopleRateModifier }) => greatPeopleRateModifier),
        (0, religions_1.hasStateReligion)(city, game)
            ? (0, civics_1.civicTotal)(player, ({ stateReligionGreatPeopleRateModifier }) => stateReligionGreatPeopleRateModifier, game)
            : 0,
        (0, goldenAge_1.goldenAgeApplies)(player, game)
            ? defines_1.defines.GOLDEN_AGE_GREAT_PEOPLE_MODIFIER
            : 0,
    ].reduce((total, amount) => total + amount, 0));
};
exports.greatPeoplePercent = greatPeoplePercent;
/** What `city` gathers each turn towards a great person of each kind: by its specialists, and by its wonders, even those that are no other use any more. */
const greatPeoplePoints = (city, game) => {
    const standing = (0, buildings_1.buildingsIn)(city, game), percent = (0, exports.greatPeoplePercent)(city, game);
    let before = 0;
    return greatPeopleTable_1.pointsTable
        .map(([{ entry }, Points]) => {
        const from = before;
        before =
            from +
                specialistTable_1.specialistTable
                    .filter((known) => known.entry.greatPeopleUnitClass === entry.class)
                    .reduce((total, known) => total +
                    known.entry.greatPeopleRateChange *
                        ((0, specialists_1.citizensAs)(city, known, game) + (0, specialists_1.freeIn)(city, known, game)), 0) +
                standing
                    .filter((known) => known.entry.greatPeopleUnitClass === entry.class)
                    .reduce((total, known) => total + known.entry.greatPeopleRateChange, 0);
        // Whole points, that come to what they'd all come to together.
        return [
            Points,
            Math.floor((before * percent) / 100) -
                Math.floor((from * percent) / 100),
        ];
    })
        .filter(([, amount]) => amount > 0);
};
exports.greatPeoplePoints = greatPeoplePoints;
//# sourceMappingURL=points.js.map