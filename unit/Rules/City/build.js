"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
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
        rule('not-outdone', (known, city) => !(0, training_1.isOutdone)(known, city, game)),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=build.js.map