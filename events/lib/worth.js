"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.bestOf = exports.worthOf = void 0;
const choices_1 = require("./choices");
const attitude_1 = require("../../diplomacy/lib/attitude");
const buildingTable_1 = require("../../buildings/buildingTable");
const eventTable_1 = require("../eventTable");
const power_1 = require("../../power/lib/power");
const means_1 = require("../../computer-player/lib/means");
const unitTable_1 = require("../../unit/unitTable");
const training_1 = require("../../unit/lib/training");
/** How many turns of something that lasts a computer player counts it as. */
const LASTING = 20;
/** What each is worth a turn in a city, in gold. */
const WORTH = {
    commerce: 3,
    culture: 1,
    espionage: 2,
    food: 5,
    gold: 3,
    happy: 8,
    health: 6,
    production: 5,
    research: 3,
};
/** What a specialist who costs nothing is worth a turn. */
const SPECIALIST_WORTH = 12;
/** What those and that which can't be made are counted as costing. */
const PRICELESS = 200;
const sum = (values) => values.reduce((total, value) => total + value, 0);
const all = (amounts) => sum(Object.values(amounts !== null && amounts !== void 0 ? amounts : {}));
/** What `choice` adds each turn in each city it's felt in. */
const eachTurn = (choice) => {
    var _a, _b, _c, _d;
    return (((_a = choice.happy) !== null && _a !== void 0 ? _a : 0) + all(choice.buildingExtraHappies)) * WORTH.happy +
        (((_b = choice.health) !== null && _b !== void 0 ? _b : 0) + all(choice.buildingExtraHealths)) * WORTH.health +
        all(choice.freeSpecialistCounts) * SPECIALIST_WORTH +
        sum(((_c = choice.buildingExtraYields) !== null && _c !== void 0 ? _c : []).map(({ extraYield, yieldType }) => extraYield * WORTH[yieldType.toLowerCase()])) +
        sum(((_d = choice.buildingExtraCommerces) !== null && _d !== void 0 ? _d : []).map(({ commerceType, extraCommerce }) => extraCommerce * WORTH[commerceType.toLowerCase()]));
};
/** What it does there once. */
const atOnce = (choice) => {
    var _a, _b, _c, _d, _e, _f, _g;
    return ((_a = choice.food) !== null && _a !== void 0 ? _a : 0) +
        ((_b = choice.foodPercent) !== null && _b !== void 0 ? _b : 0) / 4 +
        ((_c = choice.populationChange) !== null && _c !== void 0 ? _c : 0) * 30 -
        ((_d = choice.revoltTurns) !== null && _d !== void 0 ? _d : 0) * 60 -
        ((_e = choice.hurryAnger) !== null && _e !== void 0 ? _e : 0) * 60 +
        ((_f = choice.happyTurns) !== null && _f !== void 0 ? _f : 0) * 10 +
        ((_g = choice.culture) !== null && _g !== void 0 ? _g : 0) / 2;
};
const unitsWorth = (choice, happening) => {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j;
    const unit = happening.unit(), worthOf = (cost) => cost === undefined || cost <= 0 ? PRICELESS : 2 * cost;
    return ((choice.unitClass === undefined
        ? 0
        : ((_a = choice.numFreeUnits) !== null && _a !== void 0 ? _a : 0) *
            worthOf((_b = (0, training_1.unitFor)(happening.player(), choice.unitClass)) === null || _b === void 0 ? void 0 : _b.entry.cost)) +
        (unit === null
            ? 0
            : (choice.disbandUnit ? -worthOf((_c = (0, unitTable_1.unitEntry)(unit)) === null || _c === void 0 ? void 0 : _c.cost) : 0) +
                2 * ((_e = (_d = (0, unitTable_1.unitEntry)(unit)) === null || _d === void 0 ? void 0 : _d.combat) !== null && _e !== void 0 ? _e : 0) * ((_f = choice.unitExperience) !== null && _f !== void 0 ? _f : 0) -
                10 * ((_g = choice.unitImmobileTurns) !== null && _g !== void 0 ? _g : 0)) +
        100 *
            (Object.keys((_h = choice.unitCombatPromotions) !== null && _h !== void 0 ? _h : {}).length +
                Object.keys((_j = choice.unitClassPromotions) !== null && _j !== void 0 ? _j : {}).length));
};
/** What those it has to do with come to think is worth: the more, the better they're liked and the stronger they are. */
const othersWorth = (choice, happening, game) => {
    var _a, _b, _c;
    const player = happening.player(), other = happening.other();
    if (other === null) {
        return 0;
    }
    const liking = 5 * (0, attitude_1.attitudeOf)(player, other, game), religion = 15 *
        (((_a = choice.convertOwnCities) !== null && _a !== void 0 ? _a : 0) +
            (((_b = choice.convertOtherCities) !== null && _b !== void 0 ? _b : 0) * (liking + 50)) / 150);
    return (religion +
        ((liking + 50) * ((_c = choice.attitudeModifier) !== null && _c !== void 0 ? _c : 0) * (0, power_1.powerOf)(other, game)) /
            Math.max(1, (0, power_1.powerOf)(player, game)) +
        // Gold that somebody else has isn't lost altogether, if they're liked.
        (choice.goldToPlayer
            ? (-liking * sum((0, choices_1.goldOf)(choice, happening, game))) / 2 / 110
            : 0));
};
/** What the choice the tables call `key` is worth to a computer player, as near as it can tell, with all that may come of it. */
const worthOf = (key, happening, game) => {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p;
    const choice = (0, eventTable_1.choiceCalled)(key), player = happening.player(), cities = (0, choices_1.citiesOf)(choice, happening, game).length, advance = (0, choices_1.advanceFor)(choice, happening, game), building = buildingTable_1.buildingTable.find(({ kind }) => kind.key === choice.buildingClass);
    return (
    // What they're like, which is as much as the tables leave to chance.
    Math.floor(game.rng() * choice.aiValue) +
        sum((0, choices_1.goldOf)(choice, happening, game)) / 2 +
        ((_a = choice.espionagePoints) !== null && _a !== void 0 ? _a : 0) +
        (advance === null
            ? 0
            : ((0, choices_1.priceOf)(advance, player, game) * ((_b = choice.techPercent) !== null && _b !== void 0 ? _b : 0)) / 100) +
        unitsWorth(choice, happening) +
        ((_c = choice.buildingChange) !== null && _c !== void 0 ? _c : 0) * 2 * ((_d = building === null || building === void 0 ? void 0 : building.entry.cost) !== null && _d !== void 0 ? _d : 0) +
        (!choice.pickCity && choice.pickOtherPlayerCity
            ? 0
            : cities * (atOnce(choice) + LASTING * eachTurn(choice))) +
        // What grows somewhere is good for those about it, or bad for them.
        ((_e = choice.featureChange) !== null && _e !== void 0 ? _e : 0) *
            ((_g = (_f = (0, choices_1.featureCalled)(choice.featureType)) === null || _f === void 0 ? void 0 : _f.entry.healthPercent) !== null && _g !== void 0 ? _g : 0) +
        30 * ((_h = choice.improvementChange) !== null && _h !== void 0 ? _h : 0) +
        10 * ((_j = choice.routeChange) !== null && _j !== void 0 ? _j : 0) +
        LASTING *
            sum(Object.entries((_k = choice.plotExtraYields) !== null && _k !== void 0 ? _k : {}).map(([kind, amount]) => amount * WORTH[kind.toLowerCase()])) +
        LASTING * ((_l = choice.freeUnitSupport) !== null && _l !== void 0 ? _l : 0) -
        (LASTING * ((_m = choice.inflationMod) !== null && _m !== void 0 ? _m : 0) * (0, means_1.costOf)(player, game)) / 100 +
        LASTING * ((_o = choice.spaceProductionMod) !== null && _o !== void 0 ? _o : 0) +
        (choice.bonusRevealed === undefined ? 0 : PRICELESS) +
        othersWorth(choice, happening, game) +
        sum(Object.entries((_p = choice.additionalEvents) !== null && _p !== void 0 ? _p : {}).map(([further, percent]) => (percent * (0, exports.worthOf)(further, happening, game)) / 100)));
};
exports.worthOf = worthOf;
/** What a computer player does about `happening`, of `choices`. */
const bestOf = (choices, happening, game) => choices
    .map((key) => [key, (0, exports.worthOf)(key, happening, game)])
    .reduce((best, each) => (each[1] > best[1] ? each : best), [
    null,
    -Infinity,
])[0];
exports.bestOf = bestOf;
//# sourceMappingURL=worth.js.map