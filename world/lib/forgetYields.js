"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.forgetYields = void 0;
/** Has what each of `tiles` makes worked out again, for every player. */
const forgetYields = ({ players }, ...tiles) => tiles.forEach((tile) => {
    tile.clearYieldCache(null);
    players.forEach((player) => tile.clearYieldCache(player));
});
exports.forgetYields = forgetYields;
exports.default = exports.forgetYields;
//# sourceMappingURL=forgetYields.js.map