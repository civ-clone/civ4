"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const entering_1 = require("@civ-clone/base-goody-hut/lib/entering");
const ActionPerformed_1 = require("@civ-clone/core-goody-hut/Rules/ActionPerformed");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Moved_1 = require("@civ-clone/core-unit/Rules/Moved");
const action_1 = require("./Rules/GoodyHut/action");
const built_1 = require("./Rules/World/built");
const discovered_1 = require("./Rules/GoodyHut/discovered");
const barbarians_1 = require("../unit/lib/barbarians");
const unitTable_1 = require("../unit/unitTable");
const register = (game) => game.rules.register(...(0, action_1.default)(game), ...(0, built_1.default)(game), ...(0, discovered_1.default)(game), new ActionPerformed_1.default('civ4-villages:goody-hut/action-performed/told', new Effect_1.default((0, entering_1.emitHutActionPerformed)(game.engine))), 
// Barbarians leave them be, and nobody finds one from the air.
new Moved_1.default('civ4-villages:unit/moved/village', new Criterion_1.default((unit) => { var _a; return !(0, barbarians_1.isBarbarianUnit)(unit) && ((_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.domain) !== 'Air'; }), new Criterion_1.default((0, entering_1.onHut)(game.goodyHuts)), new Effect_1.default((0, entering_1.enterHut)(game.goodyHuts))));
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map