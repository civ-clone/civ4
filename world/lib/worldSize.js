"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.worldSizeOf = exports.nearestSize = exports.TILES_TO_A_STEP = void 0;
const worlds_1 = require("../../tables/worlds");
/** How many tiles each step of a world's `gridWidth` and `gridHeight` is, across and down. */
exports.TILES_TO_A_STEP = 4;
const tilesOf = ({ gridHeight, gridWidth }) => gridWidth * exports.TILES_TO_A_STEP * gridHeight * exports.TILES_TO_A_STEP, standard = worlds_1.worlds.find(({ key }) => key === 'Standard');
/** The size nearest a world of `tiles` tiles, by the ratio between them, as a world here can be any size. */
const nearestSize = (tiles) => {
    const away = (entry) => Math.abs(Math.log(tilesOf(entry) / tiles));
    return worlds_1.worlds.reduce((nearest, entry) => (away(entry) < away(nearest) ? entry : nearest), standard);
};
exports.nearestSize = nearestSize;
/** What the size of the world sets, for the one being played on: Standard's, before there is one. */
const worldSizeOf = (landMassRegistry) => {
    var _a, _b;
    const world = (_b = (_a = landMassRegistry.entries()[0]) === null || _a === void 0 ? void 0 : _a.tiles()[0]) === null || _b === void 0 ? void 0 : _b.map();
    return world === undefined
        ? standard
        : (0, exports.nearestSize)(world.width() * world.height());
};
exports.worldSizeOf = worldSizeOf;
exports.default = exports.worldSizeOf;
//# sourceMappingURL=worldSize.js.map