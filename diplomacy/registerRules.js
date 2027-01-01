"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const contactRules_1 = require("@civ-clone/library-diplomacy/lib/contactRules");
const created_1 = require("./Rules/Interaction/created");
const makesContact_1 = require("./Rules/Unit/makesContact");
const register = (game) => game.rules.register(...(0, contactRules_1.contactRules)('civ4-diplomacy', {
    cityRegistry: game.cities,
    interactionRegistry: game.interactions,
    playerRegistry: game.players,
    ruleRegistry: game.rules,
    turn: game.turn,
    unitRegistry: game.units,
}), ...(0, created_1.default)(game), ...(0, makesContact_1.default)(game));
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map