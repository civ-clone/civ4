"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isOut = void 0;
const City_1 = require("@civ-clone/core-city/City");
const isDefeated_1 = require("@civ-clone/base-player/lib/isDefeated");
/**
 * Whether `player` is out of the game now that they've lost `leaving`. Whoever loses their last city is, whatever units
 *  they have. Somebody who hasn't founded their first is in it for as long as they have any unit at all.
 */
const isOut = (player, leaving, { cities, units }) => (0, isDefeated_1.default)(player, cities, units, leaving, leaving instanceof City_1.default ? null : () => true);
exports.isOut = isOut;
exports.default = exports.isOut;
//# sourceMappingURL=isOut.js.map