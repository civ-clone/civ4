"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hasMet = void 0;
const Contact_1 = require("@civ-clone/base-diplomacy-interaction-contact/Contact");
const Negotiation_1 = require("@civ-clone/core-diplomacy/Negotiation");
/** Whether `player` and `other` know of each other. */
const hasMet = (player, other, { interactions }) => interactions
    .getByPlayers(player, other)
    .some((interaction) => interaction instanceof Contact_1.default || interaction instanceof Negotiation_1.default);
exports.hasMet = hasMet;
exports.default = exports.hasMet;
//# sourceMappingURL=hasMet.js.map