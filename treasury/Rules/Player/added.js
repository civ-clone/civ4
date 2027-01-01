"use strict";
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.STARTING_GOLD = void 0;
const Added_1 = require("@civ-clone/core-player/Rules/Added");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yields_1 = require("../../../city/Yields");
const treasury_1 = require("@civ-clone/base-treasury/lib/treasury");
const eras_1 = require("../../../tables/eras");
/** The gold that everybody starts with, a game that starts later than the Ancient era not being one of ours yet. */
exports.STARTING_GOLD = (_a = eras_1.eras[0].startingGold) !== null && _a !== void 0 ? _a : 0;
const getRules = ({ cityBuilds, playerTreasuries, rules, }) => [
    new Added_1.default('civ4-treasury:player/added/treasury', new Effect_1.default((player) => (0, treasury_1.addPlayerTreasury)(player, Yields_1.Gold, exports.STARTING_GOLD, playerTreasuries, cityBuilds, rules))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=added.js.map