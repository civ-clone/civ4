"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.landLostTo = exports.shareLand = void 0;
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const landMassesOf = (player, { cities, landMasses }) => new Set(cities
    .getByPlayer(player)
    .map((city) => landMasses.getByTile(city.tile()))
    .filter((landMass) => landMass !== null));
/** Whether `player` and `other` have cities that can be marched to from each other's. */
const shareLand = (player, other, game) => {
    const ours = landMassesOf(player, game);
    return [...landMassesOf(other, game)].some((landMass) => ours.has(landMass));
};
exports.shareLand = shareLand;
/** How many tiles `player`'s cities could work, were they not `other`'s. */
const landLostTo = (player, other, { cities }) => new Set(cities
    .getByPlayer(player)
    .flatMap((city) => city.tiles().entries())
    .filter((tile) => tile.isLand() && (0, TileOwner_1.holderOf)(tile) === other)).size;
exports.landLostTo = landLostTo;
//# sourceMappingURL=land.js.map