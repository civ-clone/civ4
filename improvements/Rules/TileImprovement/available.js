"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deriveAvailableRules = void 0;
const resources_1 = require("../../../network/lib/resources");
const canHave_1 = require("../../lib/canHave");
const improvementTable_1 = require("../../improvementTable");
const Available_1 = require("@civ-clone/core-tile-improvement/Rules/Available");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const TileImprovement_1 = require("@civ-clone/core-tile-improvement/TileImprovement");
const advanceTable_1 = require("../../../science/advanceTable");
const onTile_1 = require("../../../world/lib/onTile");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const isImprovement = (subject) => Object.prototype.isPrototypeOf.call(TileImprovement_1.default, subject);
/**
 * Makes the rule for each of `Requirements`: that `player` can build it on a tile, as they know how, know how to clear
 *  what it takes the place of, and the tile is theirs and somewhere it can be. A Fort may also be on nobody's tile, and
 *  a road on anybody's.
 */
const deriveAvailableRules = (game) => (requirement) => {
    const subject = requirement.subject, advances = requirement.targets;
    if (requirement.relation !== 'requires' || !isImprovement(subject)) {
        return [];
    }
    const known = (0, improvementTable_1.knownImprovement)(subject), route = (0, improvementTable_1.knownRoute)(subject), knows = (player, advance) => game.playerResearch.getByPlayer(player).completed(advance), onTile = (tile) => game.tileImprovements.getByTile(tile);
    if (known === null && route === null) {
        return [];
    }
    return [
        new Available_1.default(requirement.id, new Criterion_1.default((...[, Improvement]) => Improvement === subject), new Criterion_1.default((...[, , player]) => requirement.mode === 'any'
            ? advances.some((advance) => knows(player, advance))
            : advances.every((advance) => knows(player, advance))), ...(known === null
            ? [
                new Criterion_1.default((...[tile]) => tile.isLand() &&
                    !(0, onTile_1.isPeak)(tile) &&
                    onTile(tile).every((other) => { var _a, _b; return ((_b = (_a = (0, improvementTable_1.knownRoute)(other)) === null || _a === void 0 ? void 0 : _a.entry.rank) !== null && _b !== void 0 ? _b : -1) < route.entry.rank; })),
                // And a railroad needs Coal or Oil beside it.
                new Criterion_1.default((...[tile, , player]) => {
                    var _a, _b;
                    return (_b = (_a = route.entry.prereqOrBonuses) === null || _a === void 0 ? void 0 : _a.some((keys) => keys.every((key) => (0, resources_1.isInReach)(key, tile, player, game)))) !== null && _b !== void 0 ? _b : true;
                }),
            ]
            : [
                new Criterion_1.default((...[tile, , player]) => {
                    const owner = game.extension(TileOwner_1.tileOwners).ownerOf(tile);
                    return (owner === player ||
                        (owner === null && known.entry.outsideBorders === true));
                }),
                // Not where it is already, or where it has grown.
                new Criterion_1.default((...[tile]) => onTile(tile).every((other) => {
                    const there = (0, improvementTable_1.knownImprovement)(other);
                    return there === null || (0, improvementTable_1.grownUp)(there) !== (0, improvementTable_1.grownUp)(known);
                })),
                new Criterion_1.default((...[tile, , player]) => {
                    var _a, _b, _c;
                    const growing = (_a = (0, canHave_1.growingOn)(game, tile)) === null || _a === void 0 ? void 0 : _a.key, clearing = (_c = (_b = known.build) === null || _b === void 0 ? void 0 : _b.featureStructs) === null || _c === void 0 ? void 0 : _c.find(({ featureType }) => featureType === growing);
                    return (clearing === undefined ||
                        knows(player, (0, advanceTable_1.advanceOf)(clearing.prereqTech)));
                }),
                new Criterion_1.default((...[tile, , player]) => (0, canHave_1.canHave)(game, tile, known, player)),
            ])),
    ];
};
exports.deriveAvailableRules = deriveAvailableRules;
exports.default = exports.deriveAvailableRules;
//# sourceMappingURL=available.js.map