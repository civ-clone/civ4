"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.apart = void 0;
/**
 * How far apart two tiles are, as the game counts it where it isn't a unit's moves: the longer way, and half the
 *  shorter. And the longer way by itself, `across`, for what goes by squares about a tile. On a map with no such axes, both are the steps between.
 */
const apart = (from, to) => {
    var _a, _b;
    const delta = (_b = (_a = from
        .map()
        .topology()).logicalDelta) === null || _b === void 0 ? void 0 : _b.call(_a, from.x(), from.y(), to.x(), to.y());
    if (!delta) {
        const steps = Math.ceil(from.distanceFrom(to));
        return { across: steps, distance: steps };
    }
    const [longer, shorter] = delta.map(Math.abs).sort((a, b) => b - a);
    return { across: longer, distance: longer + Math.floor(shorter / 2) };
};
exports.apart = apart;
exports.default = exports.apart;
//# sourceMappingURL=apart.js.map