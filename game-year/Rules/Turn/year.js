"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Year_1 = require("@civ-clone/core-game-year/Rules/Year");
const calendar_1 = require("../../lib/calendar");
const getRules = () => [
    new Year_1.default('civ4-game-year:turn/year/calendar', new Effect_1.default(calendar_1.yearOf)),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=year.js.map