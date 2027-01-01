"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Contact_1 = require("@civ-clone/base-diplomacy-interaction-contact/Contact");
const Created_1 = require("@civ-clone/core-diplomacy/Rules/Interaction/Created");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const declareWar_1 = require("@civ-clone/base-diplomacy/lib/declareWar");
/** People meet in peace, and stay in it until one of them declares war. */
const getRules = (game) => [
    new Created_1.default('civ4-diplomacy:interaction/created/meets-in-peace', new Criterion_1.default((interaction) => interaction instanceof Contact_1.default), new Effect_1.default((interaction) => {
        const [player, other] = interaction.players();
        (0, declareWar_1.makePeace)({
            interactionRegistry: game.interactions,
            ruleRegistry: game.rules,
        }, player, other);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=created.js.map