"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const BuildingHeld_1 = require("@civ-clone/core-city-build/Rules/BuildingHeld");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const events_1 = require("@civ-clone/base-city-lifecycle/lib/events");
const capitalizationRules_1 = require("@civ-clone/base-city-improvement-capitalization/lib/capitalizationRules");
/** What's paid for and waiting is told of, but not wealth, research or culture: nothing holds those up, they go on for good. */
const getRules = ({ engine }) => [
    new BuildingHeld_1.default('civ4-city:city/building-held/emit', new Criterion_1.default((cityBuild) => !(0, capitalizationRules_1.isBuildingCapitalization)(cityBuild)), new Effect_1.default((cityBuild, item, held) => (0, events_1.emitBuildingHeld)(cityBuild, item, held, engine))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=building-held.js.map