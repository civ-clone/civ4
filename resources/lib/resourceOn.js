"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resourceKnownTo = exports.isRevealed = exports.resourceOn = void 0;
const resourceTable_1 = require("../resourceTable");
const Fortune_1 = require("../../events/Fortune");
/** The resource on `tile`, whoever knows of it. */
const resourceOn = (tile, terrainFeatureRegistry) => {
    for (const feature of terrainFeatureRegistry.getByTerrain(tile.terrain())) {
        const known = (0, resourceTable_1.knownResource)(feature);
        if (known !== null) {
            return known;
        }
    }
    return null;
};
exports.resourceOn = resourceOn;
/** Whether `player` has learnt to see `resource`, or come upon it. */
const isRevealed = ({ entry, revealedBy }, player, game) => revealedBy === null ||
    game.playerResearch.getByPlayer(player).completed(revealedBy) ||
    (0, Fortune_1.fortuneOf)(player, `${Fortune_1.REVEALED}${entry.key}`, game) > 0;
exports.isRevealed = isRevealed;
/** The resource on `tile` as `player` knows it: nothing where they've yet to learn to see it. Nobody in particular sees only what needs no learning. */
const resourceKnownTo = (tile, player, game) => {
    const known = (0, exports.resourceOn)(tile, game.terrainFeatures);
    return known !== null &&
        (player === null
            ? known.revealedBy === null
            : (0, exports.isRevealed)(known, player, game))
        ? known
        : null;
};
exports.resourceKnownTo = resourceKnownTo;
exports.default = exports.resourceOn;
//# sourceMappingURL=resourceOn.js.map