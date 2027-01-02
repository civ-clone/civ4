"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildingScore = exports.buildingWorth = void 0;
const Yields_1 = require("../../world/Yields");
const room_1 = require("./room");
const Yields_2 = require("../../city/Yields");
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const religions_1 = require("../../religion/lib/religions");
const cityCulture_1 = require("../../culture/lib/cityCulture");
const maintenance_1 = require("../../treasury/lib/maintenance");
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
const resources_1 = require("../../network/lib/resources");
/** What a citizen more that a city may have is worth, for one the city has people for already, and for one it may yet. */
const WANTED = 3, MAY_WANT = 0.6;
/** What all else there is to a wonder is worth, for each 100 it costs. */
const A_WONDER = 1;
/** What it's worth to have a council's seat. */
const A_COUNCIL = 10;
/** What a building is scored for by what it costs: as it is for one that costs this, and less for a dearer. */
const USUAL_COST = 100;
const sum = (amounts) => Object.values(amounts !== null && amounts !== void 0 ? amounts : {}).reduce((total, amount) => total + amount, 0);
/** What of `changes` `has` says there is. */
const sumOf = (changes, has) => sum(Object.fromEntries(Object.entries(changes !== null && changes !== void 0 ? changes : {}).filter(([name]) => has(name))));
/** What making room for `more` is worth to a city with room for `left`. */
const roomWorth = (more, left) => more <= 0
    ? more * WANTED
    : Math.min(more, Math.max(0, 1 - left)) * WANTED +
        Math.max(0, more - Math.max(0, 1 - left)) * MAY_WANT;
/** What it's worth to `player` to have a council meet with them: one of a religion more, the more there are who share it. */
const councilWorth = (player, { diploVoteType, stateReligion }, game) => {
    if (diploVoteType === undefined) {
        return 0;
    }
    if (!stateReligion) {
        return A_COUNCIL;
    }
    const everybody = (0, civilizations_1.civilizations)(game.players.entries(), game.rules), own = (0, religions_1.stateReligionOf)(player, game);
    return ((2 *
        A_COUNCIL *
        everybody.filter((each) => (0, religions_1.stateReligionOf)(each, game) === own).length) /
        everybody.length);
};
/**
 * How much good `building` would do `city`, which makes `yields`: by what the table says it gives, each thing in
 *  proportion to what the city has for it to work on. Ours, as rough as the other games'.
 */
const buildingWorth = (city, { entry, limit }, yields, game) => {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q;
    const amount = (Type) => (0, reduceYields_1.reduceYield)(yields, Type), resources = (0, resources_1.resourcesOf)(city, game), hasResource = (key) => resources.has(key), size = game.cityGrowth.getByCity(city).size(), research = amount(Yields_2.Research), gold = Math.max(0, amount(Yields_2.Gold)), culture = amount(Yields_2.Culture), waters = city
        .tilesWorked()
        .entries()
        .filter((tile) => tile.isWater()).length, { research: moreResearch = 0, gold: moreGold = 0, culture: moreCulture = 0, } = (_a = entry.commerceModifiers) !== null && _a !== void 0 ? _a : {}, ownCulture = (_e = (_c = (_b = entry.obsoleteSafeCommerceChanges) === null || _b === void 0 ? void 0 : _b.culture) !== null && _c !== void 0 ? _c : (_d = entry
        .commerceChanges) === null || _d === void 0 ? void 0 : _d.culture) !== null && _e !== void 0 ? _e : 0, happiness = ((_f = entry.happiness) !== null && _f !== void 0 ? _f : 0) + sumOf(entry.bonusHappinessChanges, hasResource), health = ((_g = entry.health) !== null && _g !== void 0 ? _g : 0) + sumOf(entry.bonusHealthChanges, hasResource), { food = 0, production = 0, commerce = 0, } = (_h = entry.seaPlotYieldChanges) !== null && _h !== void 0 ? _h : {};
    return ((moreResearch * research + moreGold * gold + (moreCulture * culture) / 3) /
        100 +
        (((_k = (_j = entry.yieldModifiers) === null || _j === void 0 ? void 0 : _j.production) !== null && _k !== void 0 ? _k : 0) * amount(Yields_1.Production)) / 100 +
        // A city with no culture of its own works only what's beside it.
        (ownCulture > 0 ? ((0, cityCulture_1.levelOf)(city, game) < 2 && culture < 2 ? 4 : 0.4) : 0) +
        (((_l = entry.foodKept) !== null && _l !== void 0 ? _l : 0) / 100) *
            (amount(Yields_1.Food) >= 2 && (0, room_1.roomFor)(yields) > 0 ? 5 : 1) +
        roomWorth(happiness, (0, room_1.roomFor)(yields)) +
        roomWorth(health, (0, room_1.healthLeft)(yields)) * 0.7 +
        ((-((_m = entry.maintenanceModifier) !== null && _m !== void 0 ? _m : 0) / 100) * (0, maintenance_1.maintenanceOf)(city, game)) /
            100 +
        waters * (food * 1.5 + production * 1.5 + commerce) +
        ((_o = entry.tradeRoutes) !== null && _o !== void 0 ? _o : 0) * 1.5 +
        sum(entry.specialistCounts) * (size > 6 ? 0.5 : 0.1) +
        sum(entry.freeSpecialistCounts) * 2 +
        (sum(entry.unitCombatFreeExperiences) +
            sum(entry.domainFreeExperiences) +
            ((_p = entry.experience) !== null && _p !== void 0 ? _p : 0)) *
            (amount(Yields_1.Production) >= 8 ? 0.12 : 0.02) +
        ((_q = entry.defense) !== null && _q !== void 0 ? _q : 0) * 0.005 +
        sum(entry.yieldChanges) +
        (limit === null ? 0 : (A_WONDER * entry.cost) / 100) +
        councilWorth(city.player(), entry, game));
};
exports.buildingWorth = buildingWorth;
/** The same, less where it costs the city more to build. */
const buildingScore = (city, known, yields, game) => {
    const worth = (0, exports.buildingWorth)(city, known, yields, game);
    return worth <= 0
        ? 0
        : worth * Math.sqrt(USUAL_COST / Math.max(20, known.entry.cost));
};
exports.buildingScore = buildingScore;
//# sourceMappingURL=buildingWorth.js.map