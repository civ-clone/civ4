"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cultureAnger = void 0;
const enemies_1 = require("../../diplomacy/lib/enemies");
const CultureOnTile_1 = require("../CultureOnTile");
const defines_1 = require("../../tables/defines");
const cityCulture_1 = require("./cityCulture");
/** How many of `city`'s people, in thousandths, would sooner be somebody else's, whose culture is felt there: more at war with them. */
const cultureAnger = (city, game) => {
    const felt = game
        .extension(CultureOnTile_1.cultureOnTiles)
        .getByTile(city.tile())
        .filter((entry) => entry.value() > 0 && (0, cityCulture_1.isAlive)(entry.player(), game)), total = felt.reduce((sum, entry) => sum + entry.value(), 0), others = felt
        .filter((entry) => entry.player() !== city.player())
        .reduce((sum, entry) => sum +
        ((0, enemies_1.areEnemies)(city.player(), entry.player(), game)
            ? Math.floor((entry.value() *
                (100 + defines_1.defines.AT_WAR_CULTURE_ANGER_MODIFIER)) /
                100)
            : entry.value()), 0);
    return total === 0
        ? 0
        : Math.floor((defines_1.defines.CULTURE_PERCENT_ANGER * others) / total);
};
exports.cultureAnger = cultureAnger;
exports.default = exports.cultureAnger;
//# sourceMappingURL=anger.js.map