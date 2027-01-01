"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.tire = void 0;
const CultureOnTile_1 = require("../../culture/CultureOnTile");
const borders_1 = require("../../diplomacy/lib/borders");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const WarWeariness_1 = require("../WarWeariness");
/** How much of the culture on `tile` is `player`'s, or that of somebody whose borders are open to them. */
const friendlyCulture = (tile, player, game) => game
    .extension(CultureOnTile_1.cultureOnTiles)
    .getByTile(tile)
    .filter((culture) => culture.player() === player ||
    (0, borders_1.haveOpenBorders)(culture.player(), player, game))
    .reduce((total, culture) => total + culture.value(), 0);
/**
 * Something has happened on `tile` that tires `player`'s people of war with `rival`: the more so the further from home it
 *  is. Nobody minds fighting in their own country, and nobody tires of fighting barbarians.
 */
const tire = (player, rival, tile, points, game) => {
    if (player === rival || (0, isBarbarian_1.default)(player) || (0, isBarbarian_1.default)(rival)) {
        return;
    }
    const ours = friendlyCulture(tile, player, game), theirs = friendlyCulture(tile, rival, game), share = ours + theirs === 0 ? 100 : Math.floor((100 * theirs) / (ours + theirs));
    if (share > 0) {
        game
            .extension(WarWeariness_1.warWeariness)
            .between(player, rival)
            .add(share * points);
    }
};
exports.tire = tire;
exports.default = exports.tire;
//# sourceMappingURL=tire.js.map