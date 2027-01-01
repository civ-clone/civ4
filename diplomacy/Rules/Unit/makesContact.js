"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const MakesContact_1 = require("@civ-clone/library-diplomacy/Rules/Unit/MakesContact");
const apart_1 = require("../../../world/lib/apart");
const defines_1 = require("../../../tables/defines");
const territory_1 = require("../../../unit/lib/territory");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const seen_1 = require("@civ-clone/base-unit-seen/lib/seen");
/** As far as any unit sees: one with each promotion that helps, from a hill. */
const FURTHEST = 4;
/**
 * A unit meets whoever's land it can see, and whoever can see it: from their own land, or from any unit of theirs, if
 *  it isn't hidden from them.
 */
const getRules = (game) => [
    new MakesContact_1.default('civ4-diplomacy:unit/makes-contact', 
    // Nobody can tell whose one without a flag is.
    new Criterion_1.default((unit) => !(0, territory_1.hidesNationality)(unit)), new Effect_1.default((unit) => {
        const tile = unit.tile(), sight = unit.visibility().value(), around = tile.getSurroundingArea(FURTHEST).entries(), found = new Set();
        around.forEach((other) => {
            const { across } = (0, apart_1.apart)(tile, other), holder = (0, TileOwner_1.holderOf)(other);
            if (holder !== null &&
                (across <= sight ||
                    (across <= defines_1.defines.PLOT_VISIBILITY_RANGE &&
                        (0, seen_1.isSeenBy)(unit, holder, game.rules)))) {
                found.add(holder);
            }
            game.units
                .getByTile(other)
                .filter((by) => by.player() !== unit.player() &&
                !found.has(by.player()) &&
                !(0, territory_1.hidesNationality)(by) &&
                across <= by.visibility().value() &&
                (0, seen_1.isSeenBy)(unit, by.player(), game.rules))
                .forEach((by) => found.add(by.player()));
        });
        found.delete(unit.player());
        return [...found];
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=makesContact.js.map