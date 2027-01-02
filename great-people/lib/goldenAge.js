"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.choose = void 0;
const SpokenFor_1 = require("../Rules/SpokenFor");
const apart_1 = require("../../world/lib/apart");
/** A golden age takes great people who are each of a different kind, wherever they are: the nearest to `unit` of those its player has who aren't spoken for. */
const choose = (game) => (unit, requirement, uses) => {
    const chosen = new Map([[unit.constructor, unit]]), others = [...game.units.getByPlayer(unit.player())].filter((other) => other !== unit &&
        other.constructor !== unit.constructor &&
        !other.destroyed() &&
        uses(other));
    // Before anybody's asked what else they have to do.
    if (new Set(others.map((other) => other.constructor)).size <
        requirement - 1) {
        return null;
    }
    others
        .map((other) => ({
        other,
        distance: (0, apart_1.apart)(unit.tile(), other.tile()).distance,
    }))
        .sort((a, b) => a.distance - b.distance)
        .forEach(({ other }) => {
        if (chosen.size < requirement &&
            !chosen.has(other.constructor) &&
            !game.rules.process(SpokenFor_1.default, other).includes(true)) {
            chosen.set(other.constructor, other);
        }
    });
    return chosen.size < requirement ? null : [...chosen.values()];
};
exports.choose = choose;
exports.default = exports.choose;
//# sourceMappingURL=goldenAge.js.map