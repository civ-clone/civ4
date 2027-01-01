"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.watersBy = exports.waterBodyOf = void 0;
// Land and water stay where they are once a world is made.
const bodies = new WeakMap();
/** All the water that `tile` is part of, or none for land. */
const waterBodyOf = (tile) => {
    const known = bodies.get(tile);
    if (known !== undefined) {
        return known;
    }
    const body = new Set(tile.isWater() ? [tile] : []);
    // A set gives what's added to it as it's gone through, too.
    body.forEach((water) => water
        .getNeighbours()
        .filter((beside) => beside.isWater())
        .forEach((beside) => body.add(beside)));
    [tile, ...body].forEach((water) => bodies.set(water, body));
    return body;
};
exports.waterBodyOf = waterBodyOf;
/** Each stretch of water beside `tile`. */
const watersBy = (tile) => [
    ...new Set(tile
        .getNeighbours()
        .filter((beside) => beside.isWater())
        .map(exports.waterBodyOf)),
];
exports.watersBy = watersBy;
exports.default = exports.waterBodyOf;
//# sourceMappingURL=waterBody.js.map