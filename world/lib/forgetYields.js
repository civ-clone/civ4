"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.forgetYields = exports.rememberedOf = void 0;
const remembered = new WeakMap();
/** What's been worked out of `game`'s tiles under `name`, until what any of them makes may have changed (`forgetYields`). */
const rememberedOf = ({ players }, name) => {
    var _a, _b;
    const all = (_a = remembered.get(players)) !== null && _a !== void 0 ? _a : new Map(), known = (_b = all.get(name)) !== null && _b !== void 0 ? _b : new Map();
    remembered.set(players, all);
    all.set(name, known);
    return known;
};
exports.rememberedOf = rememberedOf;
/** Has what each of `tiles` makes worked out again, for every player. */
const forgetYields = ({ players }, ...tiles) => {
    remembered.delete(players);
    tiles.forEach((tile) => {
        tile.clearYieldCache(null);
        players.forEach((player) => tile.clearYieldCache(player));
    });
};
exports.forgetYields = forgetYields;
exports.default = exports.forgetYields;
//# sourceMappingURL=forgetYields.js.map