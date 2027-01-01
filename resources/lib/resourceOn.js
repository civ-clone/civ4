"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resourceKnownTo = exports.isRevealed = exports.resourceOn = void 0;
const resourceTable_1 = require("../resourceTable");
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
/** Whether `player` has learnt to see `resource`. */
const isRevealed = ({ revealedBy }, player, playerResearchRegistry) => revealedBy === null ||
    playerResearchRegistry.getByPlayer(player).completed(revealedBy);
exports.isRevealed = isRevealed;
/** The resource on `tile` as `player` knows it: nothing where they've yet to learn to see it. Nobody in particular sees only what needs no learning. */
const resourceKnownTo = (tile, player, { playerResearch, terrainFeatures, }) => {
    const known = (0, exports.resourceOn)(tile, terrainFeatures);
    return known !== null &&
        (player === null
            ? known.revealedBy === null
            : (0, exports.isRevealed)(known, player, playerResearch))
        ? known
        : null;
};
exports.resourceKnownTo = resourceKnownTo;
exports.default = exports.resourceOn;
//# sourceMappingURL=resourceOn.js.map