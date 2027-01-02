"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Interaction_1 = require("@civ-clone/core-diplomacy/Rules/Negotiation/Interaction");
/** What's said in talks is kept, as the talks are. */
const getRules = (game) => [
    new Interaction_1.default('civ4-diplomacy:negotiation/interaction/register', new Effect_1.default((interaction) => game.interactions.register(interaction))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=interaction.js.map