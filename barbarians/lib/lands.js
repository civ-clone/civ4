"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.stretchesOf = void 0;
const waterBody_1 = require("../../world/lib/waterBody");
const known = new WeakMap();
/** Every stretch of land and water there is, which stay as they are once a world's made. */
const stretchesOf = (world, { landMasses }) => {
    const existing = known.get(world);
    if (existing !== undefined) {
        return existing;
    }
    const stretches = [
        ...landMasses
            .entries()
            .map((mass) => ({ isWater: false, tiles: new Set(mass.tiles()) })),
        ...[
            ...new Set(world
                .entries()
                .filter((tile) => tile.isWater())
                .map(waterBody_1.waterBodyOf)),
        ].map((tiles) => ({ isWater: true, tiles })),
    ];
    known.set(world, stretches);
    return stretches;
};
exports.stretchesOf = stretchesOf;
exports.default = exports.stretchesOf;
//# sourceMappingURL=lands.js.map