"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const improvementTable_1 = require("../../improvementTable");
const Built_1 = require("@civ-clone/core-tile-improvement/Rules/Built");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const FeatureCleared_1 = require("../FeatureCleared");
const terrainTable_1 = require("../../../world/terrainTable");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const Growth_1 = require("../../Growth");
const change_1 = require("../../lib/change");
/**
 * A tile has one improvement and one road, so a new one takes the place of the last, and of the woods it had to clear.
 */
const getRules = (game) => [
    new Built_1.default('civ4-improvements:tile-improvement/built/register', new Criterion_1.default((tile, improvement) => game.tileImprovements
        .getByTile(tile)
        .every(({ constructor }) => constructor !== improvement.constructor)), new Effect_1.default((tile, improvement) => {
        var _a, _b, _c, _d;
        const replaces = [improvementTable_1.knownImprovement, improvementTable_1.knownRoute].find((known) => known(improvement) !== null), gone = replaces === undefined
            ? []
            : game.tileImprovements
                .getByTile(tile)
                .filter((other) => replaces(other) !== null), cleared = (_d = (_c = (_b = (_a = (0, improvementTable_1.knownImprovement)(improvement)) === null || _a === void 0 ? void 0 : _a.build) === null || _b === void 0 ? void 0 : _b.featureStructs) === null || _c === void 0 ? void 0 : _c.map(({ featureType }) => featureType)) !== null && _d !== void 0 ? _d : [];
        game.tileImprovements.unregister(...gone);
        gone.forEach((each) => game.extension(Growth_1.growths).forget(each));
        game.terrainFeatures
            .getByTerrain(tile.terrain())
            .map((feature) => { var _a; return (_a = (0, terrainTable_1.featureEntry)(feature)) === null || _a === void 0 ? void 0 : _a.key; })
            .filter((key) => key !== undefined && cleared.includes(key))
            .forEach((key) => game.rules.process(FeatureCleared_1.default, tile, key, (0, TileOwner_1.holderOf)(tile)));
        game.tileImprovements.register(improvement);
        [...gone, improvement].forEach((changed) => (0, change_1.improvementChanged)(game, tile, changed));
        game.engine.emit('tile-improvement:built', tile, improvement);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=built.js.map