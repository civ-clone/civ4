"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isComputer = void 0;
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const isHuman_1 = require("@civ-clone/base-difficulty/lib/isHuman");
/** Whether `player` is a civilization no person plays, and so one these rules decide for. */
const isComputer = (player, { clients, rules }) => (0, civilizations_1.civilizations)([player], rules).length > 0 && !(0, isHuman_1.default)(player, clients);
exports.isComputer = isComputer;
exports.default = exports.isComputer;
//# sourceMappingURL=isComputer.js.map