"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.latitudeOf = void 0;
/** How far `tile` is from the equator, of 90. */
const latitudeOf = (tile, world) => {
    const middle = (world.height() - 1) / 2;
    return middle === 0 ? 0 : (Math.abs(tile.y() - middle) / middle) * 90;
};
exports.latitudeOf = latitudeOf;
exports.default = exports.latitudeOf;
//# sourceMappingURL=latitude.js.map