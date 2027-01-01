"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const civilizationTable_1 = require("./civilizationTable");
const extra_yield_1 = require("./Rules/Tile/extra-yield");
const spawn_1 = require("./Rules/Player/spawn");
const yield_1 = require("./Rules/City/yield");
const registerCivilizations_1 = require("@civ-clone/base-civilizations/lib/registerCivilizations");
const register = (game) => {
    (0, registerCivilizations_1.registerCivilizations)(game, civilizationTable_1.civilizationTable.map(({ civilization, leaders }) => [
        civilization,
        leaders.map(({ leader }) => leader),
    ]));
    game.rules.register(...(0, extra_yield_1.default)(), ...(0, yield_1.default)(), ...(0, spawn_1.default)(game));
};
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map