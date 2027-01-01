"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.raiderFor = exports.animalFor = void 0;
const unitTable_1 = require("../../unit/unitTable");
const terrainTable_1 = require("../../world/terrainTable");
const advanceTable_1 = require("../../science/advanceTable");
const bonuses_1 = require("../../tables/bonuses");
const training_1 = require("../../unit/lib/training");
/** How much likelier those made for attacking are to come than the rest, where chance goes up to a thousand. */
const ATTACKER = 200;
/** The one of `units` that chance favours, with a lead for those that `lead` gives one. */
const drawn = (units, rng, lead = () => 0) => units.reduce(([best, most], known) => {
    const value = Math.floor(rng() * 1000) + 1 + lead(known);
    return value > most ? [known, value] : [best, most];
}, [null, 0])[0];
/** Which beast lives on `tile`, by what grows there or, where nothing does, by the ground. */
const animalFor = (tile, { rng, terrainFeatures }) => {
    var _a, _b;
    const growing = terrainFeatures
        .getByTerrain(tile.terrain())
        .map(terrainTable_1.featureEntry)
        .find((entry) => entry !== null), ground = (_b = (_a = (0, terrainTable_1.terrainEntry)(tile.terrain())) === null || _a === void 0 ? void 0 : _a.key) !== null && _b !== void 0 ? _b : '';
    return drawn(unitTable_1.unitTable.filter(({ entry }) => {
        var _a, _b;
        return entry.animal &&
            (growing
                ? (_a = entry.featureNatives) === null || _a === void 0 ? void 0 : _a[growing.key]
                : (_b = entry.terrainNatives) === null || _b === void 0 ? void 0 : _b[ground]);
    }), rng);
};
exports.animalFor = animalFor;
/** Who comes over land, or over water, by what `barbarians` know: resources they only need to know how to come by. */
const raiderFor = (barbarians, isWater, { playerResearch, rng }) => {
    const research = playerResearch.getByPlayer(barbarians), knows = (advance) => advance === undefined || research.completed((0, advanceTable_1.advanceOf)(advance)), comesBy = (resource) => { var _a; return knows((_a = bonuses_1.bonuses.find(({ key }) => key === resource)) === null || _a === void 0 ? void 0 : _a.techCityTrade); }, kind = isWater ? 'Sea' : 'Land';
    return drawn(unitTable_1.unitTable.filter((known) => {
        var _a, _b;
        const { entry } = known;
        return (entry.domain === kind &&
            ((_a = entry.combat) !== null && _a !== void 0 ? _a : 0) > 0 &&
            !entry.onlyDefensive &&
            (0, training_1.isTrained)(known) &&
            (0, training_1.unitFor)(barbarians, entry.class) === known &&
            [entry.prereqTech, ...((_b = entry.techTypes) !== null && _b !== void 0 ? _b : [])].every(knows) &&
            (entry.bonusType === undefined || comesBy(entry.bonusType)) &&
            (entry.prereqBonuses === undefined || entry.prereqBonuses.some(comesBy)));
    }), rng, ({ entry }) => { var _a; return ((_a = entry.unitAIs) === null || _a === void 0 ? void 0 : _a[isWater ? 'AttackSea' : 'Attack']) ? ATTACKER : 0; });
};
exports.raiderFor = raiderFor;
//# sourceMappingURL=raiders.js.map