"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.explode = void 0;
const buildings_1 = require("../../buildings/lib/buildings");
const TerrainFeatures_1 = require("../../world/TerrainFeatures");
const Removed_1 = require("@civ-clone/core-tile-improvement/Rules/Removed");
const weapons_1 = require("./weapons");
const defines_1 = require("../../tables/defines");
const terrainTable_1 = require("../../world/terrainTable");
const forgetYields_1 = require("../../world/lib/forgetYields");
const onTile_1 = require("../../world/lib/onTile");
const buildingTable_1 = require("../../buildings/buildingTable");
const improvementTable_1 = require("../../improvements/improvementTable");
const putToWork_1 = require("../../culture/lib/putToWork");
const settle_1 = require("../../happiness/lib/settle");
const unitTable_1 = require("../../unit/unitTable");
const { MAX_HIT_POINTS, NUKE_BUILDING_DESTRUCTION_PROB, NUKE_FALLOUT_PROB, NUKE_NON_COMBAT_DEATH_THRESHOLD, NUKE_POPULATION_DEATH_BASE, NUKE_POPULATION_DEATH_RAND_1, NUKE_POPULATION_DEATH_RAND_2, NUKE_UNIT_DAMAGE_BASE, NUKE_UNIT_DAMAGE_RAND_1, NUKE_UNIT_DAMAGE_RAND_2, } = defines_1.defines;
/** Takes what was made of `tile`, but for its roads, and whatever grew there, and leaves it poisoned. */
const poison = (tile, game) => {
    game.tileImprovements
        .getByTile(tile)
        .filter((improvement) => (0, improvementTable_1.knownImprovement)(improvement) !== null)
        .forEach((improvement) => game.rules.process(Removed_1.default, tile, improvement));
    game.terrainFeatures.unregister(...game.terrainFeatures
        .getByTerrain(tile.terrain())
        .filter((feature) => (0, terrainTable_1.featureEntry)(feature) !== null));
    game.terrainFeatures.register(new TerrainFeatures_1.Fallout(tile.terrain()));
    (0, forgetYields_1.forgetYields)(game, tile);
};
/** What part of the harm done in `city` is done all the same, whatever shelter it has. */
const exposure = (city, game) => city === null
    ? 1
    : Math.max(0, (0, buildings_1.buildingsIn)(city, game).reduce((percent, { entry }) => { var _a; return percent + ((_a = entry.nukeModifier) !== null && _a !== void 0 ? _a : 0); }, 100)) / 100;
/**
 * A nuclear explosion over `tile`, which `by` answers for, or nobody, reaching `range` about it. Land is poisoned by halves,
 *  soldiers are hurt or lost, and anybody else is lost or comes through it. Cities lose people and buildings, though never
 *  the last of their people.
 */
const explode = (tile, range, by, game) => {
    const upTo = (most) => Math.floor(game.rng() * most), hurt = (unit, exposed) => {
        var _a, _b;
        const entry = (0, unitTable_1.unitEntry)(unit), damage = Math.floor((NUKE_UNIT_DAMAGE_BASE +
            upTo(NUKE_UNIT_DAMAGE_RAND_1) +
            upTo(NUKE_UNIT_DAMAGE_RAND_2)) *
            exposed), fights = ((_b = (_a = entry === null || entry === void 0 ? void 0 : entry.combat) !== null && _a !== void 0 ? _a : entry === null || entry === void 0 ? void 0 : entry.airCombat) !== null && _b !== void 0 ? _b : 0) > 0;
        if (fights
            ? unit.damage() + damage >= MAX_HIT_POINTS
            : damage >= NUKE_NON_COMBAT_DEATH_THRESHOLD) {
            unit.destroy(by);
        }
        else if (fights) {
            unit.setDamage(unit.damage() + damage);
        }
    };
    // Whoever works land that's spoilt does better elsewhere.
    const upset = new Set();
    (0, weapons_1.blastTiles)(tile, range).forEach((each) => {
        var _a;
        const city = game.cities.getByTile(each), exposed = exposure(city, game);
        if (city === null &&
            each.isLand() &&
            !(0, onTile_1.isPeak)(each) &&
            upTo(100) < NUKE_FALLOUT_PROB) {
            const farmers = (_a = game.workedTiles.getByTile(each)) === null || _a === void 0 ? void 0 : _a.city();
            if (farmers !== undefined) {
                upset.add(farmers);
            }
            poison(each, game);
        }
        [...game.units.getByTile(each)]
            .filter((unit) => { var _a; return ((_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.nukeImmune) !== true; })
            .forEach((unit) => {
            // Lost already with the ship it was aboard.
            if (!unit.destroyed()) {
                hurt(unit, exposed);
            }
        });
        if (city === null || city.destroyed()) {
            return;
        }
        game.cityImprovements
            .getByCity(city)
            .filter((building) => {
            var _a;
            return ((_a = (0, buildingTable_1.knownBuilding)(building)) === null || _a === void 0 ? void 0 : _a.entry.nukeImmune) !== true &&
                upTo(100) < NUKE_BUILDING_DESTRUCTION_PROB;
        })
            .forEach((building) => building.destroy());
        const growth = game.cityGrowth.getByCity(city), size = growth.size(), 
        // Never more than two in three, so there's always somebody left.
        lost = Math.floor(Math.floor((size *
            (NUKE_POPULATION_DEATH_BASE +
                upTo(NUKE_POPULATION_DEATH_RAND_1) +
                upTo(NUKE_POPULATION_DEATH_RAND_2))) /
            100) * exposed);
        for (let person = 0; person < lost; person++) {
            growth.shrink();
        }
        (0, settle_1.settle)(city, game);
    });
    upset.forEach((city) => (0, putToWork_1.putToWork)(city, game));
};
exports.explode = explode;
exports.default = exports.explode;
//# sourceMappingURL=explode.js.map