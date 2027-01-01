"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Built_1 = require("@civ-clone/core-world/Rules/Built");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Distribution_1 = require("@civ-clone/core-goody-hut/Rules/Distribution");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const GoodyHut_1 = require("@civ-clone/core-goody-hut/GoodyHut");
const canHave_1 = require("../../../improvements/lib/canHave");
const improvements_1 = require("../../../tables/improvements");
const onTile_1 = require("../../../world/lib/onTile");
const placement_1 = require("@civ-clone/base-goody-hut/lib/placement");
const resourceOn_1 = require("../../../resources/lib/resourceOn");
const terrainTable_1 = require("../../../world/terrainTable");
const village = improvements_1.improvements.find(({ goody }) => goody), LAND_PER_VILLAGE = village.tilesPerGoody, BETWEEN_VILLAGES = village.goodyRange;
/** `tiles` in an order of chance. */
const shuffled = (tiles, rng) => tiles
    .map((tile) => [tile, rng()])
    .sort(([, one], [, other]) => one - other)
    .map(([tile]) => tile);
/** Each land has as many villages as its size calls for, where there's room for them: not by a resource, or each other. */
const getRules = (game) => [
    new Distribution_1.default('civ4-villages:goody-hut/distribution/ground', new Criterion_1.default((tile) => {
        var _a, _b, _c, _d, _e;
        const growing = (0, canHave_1.growingOn)(game, tile), ground = (_b = (_a = (0, terrainTable_1.terrainEntry)(tile.terrain())) === null || _a === void 0 ? void 0 : _a.key) !== null && _b !== void 0 ? _b : '';
        return (tile.isLand() &&
            !(0, onTile_1.isPeak)(tile) &&
            !(growing === null || growing === void 0 ? void 0 : growing.impassable) &&
            !(growing === null || growing === void 0 ? void 0 : growing.noImprovement) &&
            (((_c = village.terrainMakesValids) === null || _c === void 0 ? void 0 : _c[ground]) === 1 ||
                ((_d = village.featureMakesValids) === null || _d === void 0 ? void 0 : _d[(_e = growing === null || growing === void 0 ? void 0 : growing.key) !== null && _e !== void 0 ? _e : '']) === 1) &&
            (0, resourceOn_1.resourceOn)(tile, game.terrainFeatures) === null);
    })),
    new Distribution_1.default('civ4-villages:goody-hut/distribution/apart', new Criterion_1.default((0, placement_1.noHutWithin)(BETWEEN_VILLAGES, game.goodyHuts))),
    new Built_1.default('civ4-villages:world/built/villages', new Effect_1.default((world) => {
        const rules = game.rules.get(Distribution_1.default);
        world.landMasses().forEach((mass) => {
            const tiles = mass.tiles();
            let left = Math.floor((tiles.length + LAND_PER_VILLAGE / 2) / LAND_PER_VILLAGE);
            shuffled(tiles, game.rng).forEach((tile) => {
                if (left > 0 && rules.every((rule) => rule.validate(tile))) {
                    game.goodyHuts.register(new GoodyHut_1.default(tile, game.rules));
                    left--;
                }
            });
        });
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=built.js.map