"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const VassalTerm_1 = require("./terms/VassalTerm");
const core_game_1 = require("@civ-clone/core-game");
const approach_1 = require("./lib/approach");
const AdoptCivicTerm_1 = require("./terms/AdoptCivicTerm");
const Approach_1 = require("./Approach");
const ConvertTerm_1 = require("./terms/ConvertTerm");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const JoinWarTerm_1 = require("./terms/JoinWarTerm");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const MayOffer_1 = require("@civ-clone/base-diplomacy/Rules/MayOffer");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const StopTradingTerm_1 = require("./terms/StopTradingTerm");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const errands_1 = require("./Rules/errands");
const isHuman_1 = require("@civ-clone/base-difficulty/lib/isHuman");
const isComputer_1 = require("../diplomacy/lib/isComputer");
const registerRules_1 = require("@civ-clone/base-deal-term-advance/registerRules");
const registerRules_2 = require("@civ-clone/base-deal-term-gold/registerRules");
const terms_1 = require("./Rules/terms");
/** Computer players' leaders come to people of their own accord: to ask, to demand, and to give. */
const register = (game) => {
    // Their own packages register them in the default game as they're imported.
    [
        ['base-deal-term-advance:valid', registerRules_1.register],
        ['base-deal-term-gold:valid', registerRules_2.register],
    ].forEach(([id, registerTerm]) => {
        if (game.rules.getById(id) === null) {
            registerTerm(game);
        }
    });
    game.classes.register(AdoptCivicTerm_1.default, Approach_1.default, ConvertTerm_1.default, JoinWarTerm_1.default, StopTradingTerm_1.default, VassalTerm_1.default);
    game.rules.register(...(0, errands_1.default)(game), ...(0, terms_1.default)(game), 
    // Nobody answers for a computer player what it's offered outside of talks.
    new MayOffer_1.default('civ4-approaches:may-offer/to-people', new Effect_1.default((player, other) => (0, isHuman_1.default)(other, game.clients))), 
    // Once it knows how it feels, and who it's at war with.
    new TurnStart_1.default('civ4-approaches:player/turn-start/approach', new Priority_1.default(new Priorities_1.Low().value() + 2), new Criterion_1.default((player) => (0, isComputer_1.isComputer)(player, game)), new Effect_1.default((player) => {
        (0, approach_1.takeAnswers)(player, game);
        (0, civilizations_1.civilizations)(game.players.entries(), game.rules)
            .filter((other) => (0, isHuman_1.default)(other, game.clients))
            .forEach((person) => (0, approach_1.approach)(player, person, game));
    })));
};
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map