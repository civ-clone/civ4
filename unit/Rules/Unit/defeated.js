"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Defeated_1 = require("@civ-clone/core-unit/Rules/Defeated");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const High_1 = require("@civ-clone/core-rule/Priorities/High");
const defeated_1 = require("@civ-clone/base-unit-lifecycle/lib/defeated");
/** Only the beaten unit is lost, wherever it stood and whoever stood with it. */
const getRules = ({ engine, rules, }) => [
    new Defeated_1.default('civ4-unit:unit/defeated/emit-and-destroy', 
    // High, so the beaten unit is destroyed, and counted as a loss to the winner, before any other area's rule runs.
    new High_1.default(), 
    // The action is the attack, so a listener can tell the attacker from the defender: `action.unit()` attacked.
    new Effect_1.default((0, defeated_1.emitAndDestroy)(engine, rules))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=defeated.js.map