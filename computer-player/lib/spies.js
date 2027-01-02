"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.placeOfWork = exports.spiesWanted = exports.waysIn = exports.isReady = exports.bestMission = exports.marksOf = void 0;
const missions_1 = require("../../espionage/lib/missions");
const spies_1 = require("../../espionage/lib/spies");
const points_1 = require("../../espionage/lib/points");
const enemies_1 = require("../../diplomacy/lib/enemies");
const attitude_1 = require("../../diplomacy/lib/attitude");
const walking_1 = require("@civ-clone/base-strategy-great-person/Strategies/walking");
const guards_1 = require("./guards");
const defines_1 = require("../../tables/defines");
const stillness_1 = require("../../unit/lib/stillness");
/** Somebody isn't worth a spy before there's as much as this to spend on them. */
const WORTH_A_SPY = 200;
const MOST_SPIES = 2;
/** What it's worth giving a spy away for: what costs less than this does too little, as taking the last of somebody's gold. */
const LEAST_TO_SPEND = 20;
/** What each mission is worth for each point it costs: against an enemy, and against anybody else who isn't a friend. */
const WORTH = {
    BuyTech: [3, 3],
    CityInsertCulture: [0, 1],
    CityPoisonWater: [1, 0],
    CityRevolt: [0.5, 0],
    CityUnhappiness: [1, 0],
    Counterespionage: [0, 0],
    DestroyBuilding: [0.5, 0],
    DestroyImprovement: [1, 0],
    DestroyProduction: [1.5, 0],
    StealTreasury: [1, 1],
};
/** Whom `player` would send spies to: nobody they're friends with, and nobody they've little to spend on, whoever there's most on first. */
const marksOf = (player, game) => (0, points_1.rivalsOf)(player, game)
    .filter((rival) => (0, points_1.pointsAgainst)(player, rival, game) >= WORTH_A_SPY &&
    ((0, enemies_1.areEnemies)(player, rival, game) ||
        (0, attitude_1.attitudeLevel)(player, rival, game) !== 'Friendly'))
    .sort((one, other) => (0, points_1.pointsAgainst)(player, other, game) - (0, points_1.pointsAgainst)(player, one, game));
exports.marksOf = marksOf;
/** The best `spy` could do to `on` where they are, if it's worth doing: the most for what it costs, and of two as good, the dearer. */
const bestMission = (spy, on, game) => {
    var _a;
    const atWar = (0, enemies_1.areEnemies)(spy.player(), on, game), worthOf = ({ mission }) => { var _a, _b; return (_b = (_a = WORTH[mission]) === null || _a === void 0 ? void 0 : _a[atWar ? 0 : 1]) !== null && _b !== void 0 ? _b : 0; };
    return ((_a = (0, missions_1.missionsFor)(spy, on, game)
        .filter((offer) => worthOf(offer) > 0 && offer.cost >= LEAST_TO_SPEND)
        .sort((one, other) => worthOf(other) - worthOf(one) || other.cost - one.cost)[0]) !== null && _a !== void 0 ? _a : null);
};
exports.bestMission = bestMission;
/** Whether `spy` has lain low for as long as it's any use to, which makes all they do the cheaper. */
const isReady = (spy, game) => (0, stillness_1.turnsStill)(spy, game) >= defines_1.defines.MAX_FORTIFY_TURNS;
exports.isReady = isReady;
/** The cities of `mark`'s that `spy`'s player has seen and they can get to, the nearest first. */
const waysIn = (spy, mark, game) => game.cities
    .getByPlayer(mark)
    .filter((city) => (0, guards_1.knows)(spy.player(), city.tile(), game) &&
    (0, walking_1.canReach)(spy, city.tile(), game))
    .sort((one, other) => one.tile().distanceFrom(spy.tile()) -
    other.tile().distanceFrom(spy.tile()));
exports.waysIn = waysIn;
/** How many spies `city`'s player has any use for from there: one for each of those they'd spy on with a city on the same land, as they go on foot, and no more than a couple. */
const spiesWanted = (city, game) => Math.min(MOST_SPIES, (0, exports.marksOf)(city.player(), game).filter((mark) => game.cities
    .getByPlayer(mark)
    .some((each) => game.landMasses.getByTile(each.tile()) ===
    game.landMasses.getByTile(city.tile()))).length);
exports.spiesWanted = spiesWanted;
/** Whose land `spy` is at work on, if it's a city of somebody worth spying on. */
const placeOfWork = (spy, game) => {
    const on = (0, spies_1.isSpy)(spy) ? (0, spies_1.hostOf)(spy, game) : null;
    return on !== null &&
        game.cities.getByTile(spy.tile()) !== null &&
        (0, exports.marksOf)(spy.player(), game).includes(on)
        ? on
        : null;
};
exports.placeOfWork = placeOfWork;
//# sourceMappingURL=spies.js.map