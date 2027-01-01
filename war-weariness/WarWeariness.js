"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.warWeariness = void 0;
const WarWeariness_1 = require("@civ-clone/base-war-weariness/WarWeariness");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** How weary each player's people are of each war, in hundredths of a point, saved with the game. */
exports.warWeariness = (0, Extension_1.defineExtension)('civ4-war-weariness:weariness', {
    create: () => new WarWeariness_1.WarWearinessRegistry(),
    disposition: 'state',
});
exports.default = exports.warWeariness;
//# sourceMappingURL=WarWeariness.js.map