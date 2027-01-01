"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const PickStartTile_1 = require("@civ-clone/core-world-generator/Rules/PickStartTile");
const startTiles_1 = require("../../lib/startTiles");
const getRules = (game) => [
    new PickStartTile_1.default('civ4-world:player/pick-start-tile', new Effect_1.default((world, player, used) => 
    // With nowhere left, whoever asked says so.
    (0, startTiles_1.startTileFor)(world, used, game))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=pick-start-tile.js.map