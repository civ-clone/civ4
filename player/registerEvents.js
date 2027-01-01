"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerEvents = void 0;
require("@civ-clone/core-turn-based-game/registerEvents");
const core_game_1 = require("@civ-clone/core-game");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const playerEvents_1 = require("@civ-clone/base-player/lib/playerEvents");
const turns_1 = require("@civ-clone/base-player/lib/turns");
const registerEvents = (game) => {
    (0, playerEvents_1.default)(game).forEach(([event, handler]) => game.engine.on(event, handler));
    // Everybody in turn, and then the barbarians.
    game.engine.on('turn:start', () => {
        const players = game.players.entries();
        (0, turns_1.startTurn)([
            ...players.filter((player) => !(0, isBarbarian_1.isBarbarian)(player)),
            ...players.filter(isBarbarian_1.isBarbarian),
        ], game.currentPlayers, game.engine);
    });
};
exports.registerEvents = registerEvents;
(0, exports.registerEvents)(core_game_1.defaultGame);
exports.default = exports.registerEvents;
//# sourceMappingURL=registerEvents.js.map