"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
/** Nothing more goes on what nobody may spend on now, as on spies once there's nobody left to spy on. */
const getRules = ({ playerTradeRates, }) => [
    new TurnStart_1.default('civ4-trade-rate:player/turn-start/close', new Priority_1.default(0), // X High, before the cities make anything
    new Effect_1.default((player) => void playerTradeRates.getByPlayer(player).enforceMaxRates())),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=turn-start.js.map