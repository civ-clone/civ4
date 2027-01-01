"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = exports.customLimits = exports.newGameSizes = exports.MOST_PLAYERS = void 0;
const WorldSize_1 = require("@civ-clone/core-world-generator/WorldSize");
const WorldSizeRegistry_1 = require("@civ-clone/core-world-generator/WorldSizeRegistry");
const worldSize_1 = require("./lib/worldSize");
const worlds_1 = require("../tables/worlds");
/** As many as the game itself seats. */
exports.MOST_PLAYERS = 18;
// What other games call these sizes, which the page has words for.
const keys = { Standard: 'normal' }, players = { minPlayers: 2, maxPlayers: exports.MOST_PLAYERS };
/** The game's six sizes. */
const newGameSizes = () => worlds_1.worlds.map(({ defaultPlayers, gridHeight, gridWidth, key }) => {
    var _a;
    return new WorldSize_1.default((_a = keys[key]) !== null && _a !== void 0 ? _a : key.toLowerCase(), gridWidth * worldSize_1.TILES_TO_A_STEP, gridHeight * worldSize_1.TILES_TO_A_STEP, {
        topologyId: 'square',
        ...players,
        players: defaultPlayers,
        earth: false,
    });
});
exports.newGameSizes = newGameSizes;
exports.customLimits = Object.freeze({
    topologyId: 'square',
    minWidth: 32,
    maxWidth: 160,
    minHeight: 20,
    maxHeight: 100,
    minArea: 800,
    maxArea: 16000,
    ...players,
    players: 7,
});
const register = (registry = WorldSizeRegistry_1.instance) => {
    registry.register(...(0, exports.newGameSizes)().filter((size) => registry.getByKey(size.key()) === null));
    registry.setCustomLimits(exports.customLimits);
};
exports.register = register;
//# sourceMappingURL=WorldSizes.js.map