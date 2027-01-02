"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.civicWorth = exports.standingOf = void 0;
const branches_1 = require("./branches");
const Yields_1 = require("../../world/Yields");
const Yields_2 = require("../../city/Yields");
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const enemies_1 = require("../../diplomacy/lib/enemies");
const improvementTable_1 = require("../../improvements/improvementTable");
const leaderTable_1 = require("../../civilizations/leaderTable");
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
const room_1 = require("./room");
const religions_1 = require("../../religion/lib/religions");
const unitTable_1 = require("../../unit/unitTable");
const upkeep_1 = require("../../civics/lib/upkeep");
/** What a leader's favourite is worth over what it does for them. */
const FAVOURITE = 4;
/** How `player` stands, which takes asking every city what it makes: once, to weigh any number of civics by. */
const standingOf = (player, game) => {
    const cities = game.cities.getByPlayer(player), made = cities.map((city) => city.yields()), amounts = (Type) => made.map((yields) => (0, reduceYields_1.reduceYield)(yields, Type));
    return {
        cities,
        production: amounts(Yields_1.Production),
        commerce: amounts(Yields_1.Trade),
        research: amounts(Yields_2.Research),
        full: made.filter((yields) => (0, room_1.roomFor)(yields) <= 1).length,
        warring: (0, civilizations_1.civilizations)(game.players.entries(), game.rules).some((other) => other !== player && (0, enemies_1.areEnemies)(player, other, game)),
        soldiers: game.units
            .getByPlayer(player)
            .filter((unit) => { var _a; return (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.militarySupport; }).length,
        worked: cities
            .flatMap((city) => city.tilesWorked().entries())
            .flatMap((tile) => game.tileImprovements.getByTile(tile))
            .map((improvement) => { var _a; return (_a = (0, improvementTable_1.knownImprovement)(improvement)) === null || _a === void 0 ? void 0 : _a.entry.key; }),
        state: (0, religions_1.stateReligionOf)(player, game) !== null,
    };
};
exports.standingOf = standingOf;
/**
 * What `civic` would do for `player` a turn, in about as much as a point of commerce is worth: what the table says it
 *  gives, by what they have for it to work on, less what it costs. Hurrying is worth nothing, as they don't. Ours, not how the original's decide.
 */
const civicWorth = (player, civic, game, { cities, commerce, full, production, research, soldiers, state, warring, worked, } = (0, exports.standingOf)(player, game)) => {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y, _z, _0, _1, _2, _3;
    const total = (values) => values.reduce((sum, value) => sum + value, 0), onState = (amount) => (state ? amount !== null && amount !== void 0 ? amount : 0 : 0);
    return ((((_d = (_c = (0, leaderTable_1.knownLeader)((_b = (_a = player.civilization()) === null || _a === void 0 ? void 0 : _a.leader()) !== null && _b !== void 0 ? _b : null)) === null || _c === void 0 ? void 0 : _c.entry) === null || _d === void 0 ? void 0 : _d.favoriteCivic) === civic.key
        ? FAVOURITE
        : 0) +
        ((_e = civic.happyPerMilitaryUnit) !== null && _e !== void 0 ? _e : 0) * full * 2.5 +
        ((_f = civic.largestCityHappiness) !== null && _f !== void 0 ? _f : 0) * Math.min(full, 5) +
        ((_g = civic.extraHealth) !== null && _g !== void 0 ? _g : 0) * cities.length * 0.3 +
        ((_j = (_h = civic.specialistExtraCommerces) === null || _h === void 0 ? void 0 : _h.research) !== null && _j !== void 0 ? _j : 0) *
            game.specialists
                .entries()
                .filter((specialist) => cities.includes(specialist.city())).length +
        ((((_k = civic.militaryProductionModifier) !== null && _k !== void 0 ? _k : 0) +
            (civic.stateReligionBuildingProductionModifier !== undefined && state
                ? civic.stateReligionBuildingProductionModifier
                : 0) *
                2) *
            total(production) *
            (warring ? 0.5 : 0.25)) /
            100 +
        (((_l = civic.warWearinessModifier) !== null && _l !== void 0 ? _l : 0) * (warring ? -cities.length : 0)) / 50 +
        (((_o = (_m = civic.yieldModifiers) === null || _m === void 0 ? void 0 : _m.production) !== null && _o !== void 0 ? _o : 0) * total(production)) / 100 +
        (((_q = (_p = civic.capitalYieldModifiers) === null || _p === void 0 ? void 0 : _p.production) !== null && _q !== void 0 ? _q : 0) *
            (Math.max(0, ...production) + Math.max(0, ...commerce))) /
            100 +
        (((_s = (_r = civic.commerceModifiers) === null || _r === void 0 ? void 0 : _r.research) !== null && _s !== void 0 ? _s : 0) * total(research)) / 100 +
        ((_t = civic.improvementYieldChanges) !== null && _t !== void 0 ? _t : []).reduce((sum, { improvementType, improvementYields }) => sum +
            worked.filter((key) => key === improvementType).length *
                total(Object.values(improvementYields)), 0) +
        (((_u = civic.freeExperience) !== null && _u !== void 0 ? _u : 0) + onState(civic.stateReligionFreeExperience)) *
            (warring ? 2 : 1) +
        (((_v = civic.baseFreeUnits) !== null && _v !== void 0 ? _v : 0) > 0 ? Math.min(soldiers, 5) * 0.5 : 0) +
        (((_w = civic.workerSpeedModifier) !== null && _w !== void 0 ? _w : 0) * cities.length) / 100 +
        (((_x = civic.improvementUpgradeRateModifier) !== null && _x !== void 0 ? _x : 0) *
            worked.filter((key) => key === 'Cottage' || key === 'Hamlet').length) /
            200 +
        ((_y = civic.freeSpecialist) !== null && _y !== void 0 ? _y : 0) * cities.length * 3 +
        ((_z = civic.tradeRoutes) !== null && _z !== void 0 ? _z : 0) * cities.length * 2 +
        (civic.noForeignTrade ? -cities.length : 0) +
        (((_0 = civic.distanceMaintenanceModifier) !== null && _0 !== void 0 ? _0 : 0) * -cities.length) / 100 +
        (onState(civic.stateReligionGreatPeopleRateModifier) * cities.length) /
            100 +
        ((_1 = civic.nonStateReligionHappiness) !== null && _1 !== void 0 ? _1 : 0) * full -
        ((_2 = civic.goldPerMilitaryUnit) !== null && _2 !== void 0 ? _2 : 0) * soldiers -
        (civic.noCorporations
            ? (0, branches_1.branchesWorth)(player, game) +
                (0, branches_1.paidFromAbroad)(player, game) +
                // Those take a while, and a good many Executives.
                (0, branches_1.branchesToCome)(player, game) / 2
            : civic.noForeignCorporations
                ? (0, branches_1.branchesWorth)(player, game, true)
                : 0) -
        (((_3 = civic.corporationMaintenanceModifier) !== null && _3 !== void 0 ? _3 : 0) *
            (0, branches_1.paidForBranches)(player, game)) /
            100 -
        (0, upkeep_1.upkeepOf)(player, civic, game));
};
exports.civicWorth = civicWorth;
exports.default = exports.civicWorth;
//# sourceMappingURL=civicWorth.js.map