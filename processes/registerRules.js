"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const capitalizationRules_1 = require("@civ-clone/base-city-improvement-capitalization/lib/capitalizationRules");
const build_1 = require("./Rules/City/build");
const processTable_1 = require("./processTable");
const yield_modifier_1 = require("./Rules/City/yield-modifier");
const register = (game) => {
    const options = { idPrefix: 'civ4-processes' };
    game.availableCityBuildItems.register(...processTable_1.processTable.map(({ process }) => process));
    game.rules.register(...(0, build_1.getRules)(game), ...(0, capitalizationRules_1.capitalizationCost)(options), ...(0, capitalizationRules_1.capitalizationHold)(options), ...(0, capitalizationRules_1.capitalizationQueue)(options), ...(0, yield_modifier_1.getRules)(game));
};
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map