"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const TerrainChanged_1 = require("@civ-clone/core-world/Rules/TerrainChanged");
const waterChanged_1 = require("../../lib/waterChanged");
/** A tile given other ground makes something else, and may be a lake or no longer one, which the farms about it drink from. */
const getRules = (game) => [
    new TerrainChanged_1.default('civ4-improvements:tile/terrain-changed/yields', new Effect_1.default((tile) => (0, waterChanged_1.waterChanged)(game, tile))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=terrain-changed.js.map