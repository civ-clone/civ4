"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.watchedTiles = void 0;
const apart_1 = require("../../world/lib/apart");
const defines_1 = require("../../tables/defines");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
/** Every tile that somebody's watching: what their units see, and their own land and all beside it. */
const watchedTiles = (game) => {
    const watched = new Set(), watch = (from, sight) => {
        watched.add(from);
        from
            .getSurroundingArea(sight)
            .entries()
            .filter((tile) => (0, apart_1.apart)(from, tile).across <= sight)
            .forEach((tile) => watched.add(tile));
    };
    game.units
        .filter((unit) => !unit.destroyed() && !(0, isBarbarian_1.isBarbarian)(unit.player()))
        .forEach((unit) => watch(unit.tile(), unit.visibility().value()));
    game
        .extension(TileOwner_1.tileOwners)
        .filter((owner) => !(0, isBarbarian_1.isBarbarian)(owner.player()))
        .forEach((owner) => watch(owner.tile(), defines_1.defines.PLOT_VISIBILITY_RANGE));
    return watched;
};
exports.watchedTiles = watchedTiles;
exports.default = exports.watchedTiles;
//# sourceMappingURL=watched.js.map