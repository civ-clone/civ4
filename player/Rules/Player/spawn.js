"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const starting_1 = require("../../lib/starting");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Spawn_1 = require("@civ-clone/core-player/Rules/Spawn");
const spawnUnits_1 = require("@civ-clone/base-player/lib/spawnUnits");
/** What somebody has to begin with. What they know comes first, as it says who they have with them. */
const getRules = (game) => [
    new Spawn_1.default('civ4-player:player/spawn/starting-advances', new Priorities_1.High(), new Effect_1.default((player) => {
        const research = game.playerResearch.getByPlayer(player);
        (0, starting_1.startingAdvances)(player, game).forEach((advance) => research.addAdvance(advance, { starting: true }));
    })),
    new Spawn_1.default('civ4-player:player/spawn/starting-units', new Effect_1.default((player, tile) => {
        (0, spawnUnits_1.default)(player, tile, (0, starting_1.startingUnits)(player, game), game.rules);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=spawn.js.map