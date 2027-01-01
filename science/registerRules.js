"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const costOf_1 = require("./lib/costOf");
const freeAdvanceRules_1 = require("@civ-clone/base-science-free-advance/freeAdvanceRules");
const core_game_1 = require("@civ-clone/core-game");
const action_1 = require("./Rules/Player/action");
const added_1 = require("./Rules/Player/added");
const barbarians_1 = require("./Rules/Player/barbarians");
const complete_1 = require("./Rules/Research/complete");
const cost_1 = require("./Rules/Research/cost");
const requirements_1 = require("@civ-clone/base-science-research/lib/requirements");
const Requirements_1 = require("./Requirements");
const AdvanceProgress_1 = require("./AdvanceProgress");
const progress_1 = require("./Rules/Research/progress");
const started_1 = require("./Rules/Research/started");
const turn_start_1 = require("./Rules/Player/turn-start");
const register = (game) => {
    // Which advances a player can research, from the entries in `Requirements`.
    game.requirements.add(requirements_1.deriveRequirementsRules, ...Requirements_1.default);
    game.classes.register(AdvanceProgress_1.AdvanceProgress);
    (0, freeAdvanceRules_1.registerFreeAdvances)(game, 'civ4-science', costOf_1.costOf);
    game.rules.register(...(0, action_1.default)(game.playerResearch), ...(0, added_1.default)(game.advances, game.playerResearch, game.rules), ...(0, barbarians_1.default)(game), ...(0, complete_1.default)(game.engine), ...(0, cost_1.default)(game), ...(0, progress_1.default)(game), ...(0, started_1.default)(game.engine), ...(0, turn_start_1.default)(game.playerResearch, game.rules));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map