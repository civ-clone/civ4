"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const base_attitude_1 = require("@civ-clone/base-attitude");
const WarPlan_1 = require("./WarPlan");
const attitude_1 = require("./Rules/attitude");
const contactRules_1 = require("@civ-clone/library-diplomacy/lib/contactRules");
const created_1 = require("./Rules/Interaction/created");
const makesContact_1 = require("./Rules/Unit/makesContact");
const mayNegotiate_1 = require("./Rules/Player/mayNegotiate");
const interaction_1 = require("./Rules/Negotiation/interaction");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const PeaceTerm_1 = require("@civ-clone/base-deal-term-peace/PeaceTerm");
const TermInRules_1 = require("@civ-clone/core-deal/Rules/TermInRules");
const criteria_1 = require("@civ-clone/core-deal/criteria");
const registerRules_1 = require("@civ-clone/base-deal-term-peace/registerRules");
const terms_1 = require("@civ-clone/base-diplomacy/lib/rules/terms");
const offers_1 = require("@civ-clone/base-diplomacy/lib/rules/offers");
const dependencies_1 = require("./lib/dependencies");
const openBorders_1 = require("./Rules/Player/openBorders");
const registerRules_2 = require("@civ-clone/core-agreement/registerRules");
const registerRules_3 = require("@civ-clone/base-agreement-ends-at-war/registerRules");
const registerRules_4 = require("@civ-clone/base-deal-term-right-of-passage/registerRules");
const wars_1 = require("./Rules/Player/wars");
const register = (game) => {
    // Their own packages register them in the default game as they're imported.
    [
        ['core-agreement:deal/runs/make-agreement', registerRules_2.register],
        ['base-agreement-ends-at-war:agreement/ends/at-war', registerRules_3.register],
        ['base-deal-term-right-of-passage:valid', registerRules_4.register],
        ['base-deal-term-peace:order', registerRules_1.register],
    ].forEach(([id, registerThem]) => {
        if (game.rules.getById(id) === null) {
            registerThem(game);
        }
    });
    game.classes.register(base_attitude_1.AttitudeEntry, WarPlan_1.default);
    game.rules.register(...(0, attitude_1.default)(game), ...(0, contactRules_1.contactRules)('civ4-diplomacy', {
        cityRegistry: game.cities,
        interactionRegistry: game.interactions,
        playerRegistry: game.players,
        ruleRegistry: game.rules,
        turn: game.turn,
        unitRegistry: game.units,
    }), ...(0, created_1.default)(game), ...(0, makesContact_1.default)(game), ...(0, mayNegotiate_1.default)(), ...(0, interaction_1.default)(game), 
    // What people may offer each other: peace, as no computer player speaks for them.
    ...(0, offers_1.default)('civ4-diplomacy', (0, dependencies_1.dependenciesOf)(game), {
        senateAccepts: () => false,
    }), ...(0, terms_1.default)('civ4-diplomacy', (0, dependencies_1.dependenciesOf)(game)), new TermInRules_1.default('civ4-diplomacy:term/in-rules/peace', (0, criteria_1.kindIs)(PeaceTerm_1.default), new Effect_1.default(() => true)), ...(0, openBorders_1.default)(game), ...(0, wars_1.default)(game));
};
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map