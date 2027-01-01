"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const allowed_1 = require("./Rules/allowed");
const created_1 = require("./Rules/created");
const experience_1 = require("./Rules/experience");
const promotionTable_1 = require("./promotionTable");
const taken_1 = require("./Rules/taken");
const trained_1 = require("./Rules/trained");
const experienceRules_1 = require("@civ-clone/base-unit-experience/experienceRules");
const base_unit_action_promote_1 = require("@civ-clone/base-unit-action-promote");
const register = (game) => {
    // No city builds them, so a saved game could find them nowhere else. In the order they're offered in.
    game.classes.register(...promotionTable_1.promotionTable.map(({ promotion }) => promotion));
    game.availableUnitImprovements.register(...promotionTable_1.promotionTable.map(({ promotion }) => promotion));
    (0, experienceRules_1.registerExperience)(game, { prefix: 'civ4-promotions' });
    (0, base_unit_action_promote_1.registerPromote)(game, { prefix: 'civ4-promotions' });
    game.rules.register(...(0, allowed_1.getRules)(game), ...(0, created_1.getRules)(game), ...(0, experience_1.getRules)(game), ...(0, taken_1.default)(), ...(0, trained_1.getRules)(game));
};
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map