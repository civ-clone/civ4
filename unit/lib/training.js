"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isTrained = exports.trainingCost = exports.isOutdone = exports.outdoneBy = exports.hasWhatItTakes = exports.isTrainingGround = exports.laterThan = exports.nextOf = exports.unitFor = void 0;
const unitTable_1 = require("../unitTable");
const advanceTable_1 = require("../../science/advanceTable");
const civilizationTable_1 = require("../../civilizations/civilizationTable");
const computersPay_1 = require("../../difficulty/computersPay");
const defines_1 = require("../../tables/defines");
const growth_cost_1 = require("../../city/Rules/City/growth-cost");
const isByWater_1 = require("../../world/lib/isByWater");
const waterBody_1 = require("../../world/lib/waterBody");
const isHuman_1 = require("@civ-clone/base-difficulty/lib/isHuman");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const level_1 = require("../../difficulty/level");
const resourceOn_1 = require("../../resources/lib/resourceOn");
const resources_1 = require("../../network/lib/resources");
const unitClasses_1 = require("../../tables/unitClasses");
const usual = new Map(unitClasses_1.unitClasses.map(({ key, defaultUnit }) => [key, defaultUnit])), byKey = new Map(unitTable_1.unitTable.map((known) => [known.entry.key, known]));
/** The version of a class of unit that `player`'s civilization has, or nothing if it has none. */
const unitFor = (player, kind) => {
    var _a, _b, _c, _d, _e;
    const civilization = (0, civilizationTable_1.civilizationOf)(player);
    return ((_a = civilization === null || civilization === void 0 ? void 0 : civilization.noUnits) === null || _a === void 0 ? void 0 : _a.includes(kind))
        ? null
        : (_e = byKey.get((_d = (_c = (_b = civilization === null || civilization === void 0 ? void 0 : civilization.units) === null || _b === void 0 ? void 0 : _b[kind]) !== null && _c !== void 0 ? _c : usual.get(kind)) !== null && _d !== void 0 ? _d : '')) !== null && _e !== void 0 ? _e : null;
};
exports.unitFor = unitFor;
/** What `player` upgrades `known` to, a step at a time: their own version of each kind it leads to, in the kinds' order. */
const nextOf = (player, { entry }) => unitClasses_1.unitClasses
    .filter(({ key }) => { var _a; return (_a = entry.unitClassUpgrades) === null || _a === void 0 ? void 0 : _a[key]; })
    .map(({ key }) => key)
    .map((kind) => (0, exports.unitFor)(player, kind))
    .filter((known) => known !== null);
exports.nextOf = nextOf;
/** Everything `player` could ever make of `known`, however many steps on. */
const laterThan = (player, known, found = new Set()) => {
    (0, exports.nextOf)(player, known).forEach((next) => {
        if (!found.has(next)) {
            found.add(next);
            (0, exports.laterThan)(player, next, found);
        }
    });
    return found;
};
exports.laterThan = laterThan;
/**
 * Whether a city where `city` is may train `known` at all: its ships by enough water, with something in it for those that
 *  come for that, and the rest on enough land.
 */
const isTrainingGround = ({ entry }, city, game) => {
    var _a, _b;
    const size = entry.minAreaSize;
    return entry.domain === 'Sea'
        ? (0, isByWater_1.isByWater)(city.tile(), size !== null && size !== void 0 ? size : 1) &&
            (!entry.needsBonusNearby ||
                (0, waterBody_1.watersBy)(city.tile()).some((water) => [...water].some((tile) => (0, resourceOn_1.resourceOn)(tile, game.terrainFeatures) !== null)))
        : size === undefined ||
            ((_b = (_a = game.landMasses.getByTile(city.tile())) === null || _a === void 0 ? void 0 : _a.tiles().length) !== null && _b !== void 0 ? _b : 0) >= size;
};
exports.isTrainingGround = isTrainingGround;
/** What `city` has the use of, looked for only if it's asked, and once. */
const reachOf = (city, game) => {
    let resources = null;
    return () => (resources !== null && resources !== void 0 ? resources : (resources = (0, resources_1.resourcesOf)(city, game)));
};
const hasAll = (known, city, game, resources) => {
    const { bonusType, prereqBonuses, prereqTech, techTypes } = known.entry, player = city.player(), research = game.playerResearch.getByPlayer(player);
    return ((0, exports.unitFor)(player, known.entry.class) === known &&
        [...(prereqTech === undefined ? [] : [prereqTech]), ...(techTypes !== null && techTypes !== void 0 ? techTypes : [])]
            .map(advanceTable_1.advanceOf)
            .every((advance) => research.completed(advance)) &&
        (0, exports.isTrainingGround)(known, city, game) &&
        (bonusType === undefined || resources().has(bonusType)) &&
        (prereqBonuses === undefined ||
            prereqBonuses.some((key) => resources().has(key))));
};
/** Whether `city` has all it takes to train `known`, even if that's outdone by what it leads to. */
const hasWhatItTakes = (known, city, game) => hasAll(known, city, game, reachOf(city, game));
exports.hasWhatItTakes = hasWhatItTakes;
/**
 * What `city` trains in place of `known` once it could train all that that leads to, or something later on each way, or
 *  nothing while it can't: Warriors are still to be had by whoever has the Copper for Axemen but not for Spearmen.
 */
const outdoneBy = (known, city, game) => {
    const resources = reachOf(city, game), answers = new Map(), latestFrom = (from) => {
        var _a;
        const answered = answers.get(from);
        if (answered !== undefined) {
            return answered;
        }
        // Should the table ever go round in a circle.
        answers.set(from, null);
        const answer = (_a = latestOf((0, exports.nextOf)(city.player(), from).map(latestFrom))) !== null && _a !== void 0 ? _a : (hasAll(from, city, game, resources) ? from : null);
        answers.set(from, answer);
        return answer;
    }, 
    // The last of them, as the original has it.
    latestOf = (found) => { var _a; return (_a = found.filter((one) => one !== null).slice(-1)[0]) !== null && _a !== void 0 ? _a : null; }, next = (0, exports.nextOf)(city.player(), known).map(latestFrom);
    return next.includes(null) ? null : latestOf(next);
};
exports.outdoneBy = outdoneBy;
const isOutdone = (known, city, game) => (0, exports.outdoneBy)(known, city, game) !== null;
exports.isOutdone = isOutdone;
/** What the first people of a city and their belongings take: for a computer player, by how fast its cities grow. */
const settlersCost = (player, { clients, difficulty }) => {
    const food = (0, growth_cost_1.foodToGrow)(1), grows = player === null || (0, isHuman_1.isHuman)(player, clients) || (0, isBarbarian_1.isBarbarian)(player)
        ? food
        : Math.floor((food * (0, level_1.levelNumbers)(difficulty).aiGrowthPercent) / 100);
    return (defines_1.defines.ADVANCED_START_CITY_COST +
        Math.floor((grows * defines_1.defines.ADVANCED_START_POPULATION_COST) / 100));
};
/** What `player` pays in production for one of `known`, or, for nobody in particular, what it usually costs. */
const trainingCost = ({ entry }, player, game) => {
    var _a, _b;
    return entry.found
        ? settlersCost(player, game)
        : player === null
            ? (_a = entry.cost) !== null && _a !== void 0 ? _a : 0
            : (0, computersPay_1.computersPay)(player, (_b = entry.cost) !== null && _b !== void 0 ? _b : 0, ({ aiTrainPercent }) => aiTrainPercent, game);
};
exports.trainingCost = trainingCost;
/** Whether any city ever trains one: not beasts, nor the great, who come of themselves. */
const isTrained = ({ entry }) => { var _a; return entry.found === true || ((_a = entry.cost) !== null && _a !== void 0 ? _a : 0) > 0; };
exports.isTrained = isTrained;
//# sourceMappingURL=training.js.map