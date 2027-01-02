"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.tireAnywhere = exports.tire = void 0;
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
const tireBy = (player, rival, amount, game) => {
    if (amount > 0 &&
        player !== rival &&
        !(0, isBarbarian_1.default)(player) &&
        !(0, isBarbarian_1.default)(rival)) {
        game.extension(WarWeariness_1.warWeariness).between(player, rival).add(amount);
    }
};
/**
 * Something has happened on `tile` that tires `player`'s people of war with `rival`: the more so the further from home it
 *  is. Nobody minds fighting in their own country, and nobody tires of fighting barbarians.
 */
const tire = (player, rival, tile, points, game) => {
    const ours = friendlyCulture(tile, player, game), theirs = friendlyCulture(tile, rival, game), share = ours + theirs === 0 ? 100 : Math.floor((100 * theirs) / (ours + theirs));
    tireBy(player, rival, share * points, game);
};
exports.tire = tire;
/** The same of something they mind as much wherever it happened. */
const tireAnywhere = (player, rival, points, game) => tireBy(player, rival, 100 * points, game);
exports.tireAnywhere = tireAnywhere;
exports.default = exports.tire;
//# sourceMappingURL=tire.js.map