"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const levels = require("./Difficulties");
const core_game_1 = require("@civ-clone/core-game");
const register = (game) => game.availableDifficulties.register(...Object.values(levels));
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerDifficulties.js.map