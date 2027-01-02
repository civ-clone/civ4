"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const corporationTable_1 = require("../../../corporations/corporationTable");
const corporations_1 = require("../../../corporations/lib/corporations");
const buildingTable_1 = require("../../../buildings/buildingTable");
const buildings_1 = require("../../../buildings/lib/buildings");
const civics_1 = require("../../../civics/lib/civics");
const religions_1 = require("../../../religion/lib/religions");
const unitClasses_1 = require("../../../tables/unitClasses");
const Build_1 = require("@civ-clone/core-city-build/Rules/Build");
const unitTable_1 = require("../../unitTable");
const training_1 = require("../../lib/training");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Unit_1 = require("@civ-clone/core-unit/Unit");
/** Which units a city may train, besides what each needs (`Requirements`). */
const getRules = (game) => {
    const knownItem = (BuildItem) => Object.prototype.isPrototypeOf.call(Unit_1.default, BuildItem)
        ? (0, unitTable_1.knownUnit)(BuildItem)
        : null, rule = (name, allows) => new Build_1.Build(`civ4-unit:city/build/${name}`, Unit_1.default, new Criterion_1.default((city, BuildItem) => knownItem(BuildItem) !== null), new Effect_1.default((city, BuildItem) => new Criterion_1.default(() => allows(knownItem(BuildItem), city))));
    return [
        rule('own-version', (known, city) => (0, training_1.unitFor)(city.player(), known.entry.class) === known),
        rule('site', (known, city) => (0, training_1.isTrainingGround)(known, city, game)),
        rule('religion', ({ entry }, city) => entry.prereqReligion === undefined ||
            (0, religions_1.hasReligion)(city, entry.prereqReligion, game)),
        // Wherever theirs has a branch that's doing something.
        rule('corporation', ({ entry }, city) => entry.prereqCorporation === undefined ||
            (0, corporations_1.isActiveIn)(city, (0, corporationTable_1.corporationCalled)(entry.prereqCorporation), game)),
        rule('building', ({ entry }, city) => {
            if (entry.prereqBuilding === undefined) {
                return true;
            }
            const needed = (0, buildingTable_1.buildingCalled)(entry.prereqBuilding);
            // Some civics have no need of it.
            return ((0, buildings_1.buildingsIn)(city, game).includes(needed) ||
                (0, civics_1.hasCivic)(city.player(), ({ specialBuildingNotRequireds }) => (specialBuildingNotRequireds === null || specialBuildingNotRequireds === void 0 ? void 0 : specialBuildingNotRequireds[needed.entry.specialBuildingType]) !== undefined, game));
        }),
        // No more than so many at a time, with those other cities are to train.
        rule('limit', (known, city) => {
            const most = unitClasses_1.unitClasses.find(({ key }) => key === known.entry.class).maxPlayerInstances;
            return (most === undefined ||
                game.units
                    .getByPlayer(city.player())
                    .filter((unit) => !unit.destroyed() && (0, unitTable_1.knownUnit)(unit) === known)
                    .length +
                    game.cityBuilds
                        .filter((other) => other.city() !== city &&
                        other.city().player() === city.player() &&
                        !other.city().destroyed())
                        .flatMap((other) => {
                        var _a;
                        return [
                            (_a = other.building()) === null || _a === void 0 ? void 0 : _a.item(),
                            ...other.queued(),
                        ];
                    })
                        .filter((item) => item === known.unit).length <
                    most);
        }),
        rule('not-outdone', (known, city) => !(0, training_1.isOutdone)(known, city, game)),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=build.js.map