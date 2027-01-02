"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.turnsSinceMet = exports.hasMet = void 0;
const Contact_1 = require("@civ-clone/base-diplomacy-interaction-contact/Contact");
const Negotiation_1 = require("@civ-clone/core-diplomacy/Negotiation");
/** Whether `player` and `other` know of each other. */
const hasMet = (player, other, { interactions }) => interactions
    .getByPlayers(player, other)
    .some((interaction) => interaction instanceof Contact_1.default || interaction instanceof Negotiation_1.default);
exports.hasMet = hasMet;
/** How many turns ago they first did, or 0. */
const turnsSinceMet = (player, other, { interactions, turn }) => Math.max(0, ...interactions
    .getByPlayers(player, other)
    .filter((interaction) => interaction instanceof Contact_1.default)
    .map((interaction) => turn.value() - interaction.when()));
exports.turnsSinceMet = turnsSinceMet;
exports.default = exports.hasMet;
//# sourceMappingURL=hasMet.js.map