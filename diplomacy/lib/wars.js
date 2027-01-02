"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.willTalk = exports.peacePrice = exports.peaceWorth = exports.warWorth = exports.oddsAgainst = exports.plan = exports.endWar = exports.breakPeace = exports.goToWar = exports.mayDeclareWar = exports.mayBreakPeace = exports.promisePeace = exports.isPeaceSworn = exports.planFor = exports.plansOf = exports.enemiesOf = exports.atWarWith = void 0;
const vassals_1 = require("../../vassals/lib/vassals");
const Declarations_1 = require("@civ-clone/library-diplomacy/Declarations");
const attitude_1 = require("./attitude");
const WarPlan_1 = require("../WarPlan");
const declareWar_1 = require("@civ-clone/base-diplomacy/lib/declareWar");
const base_attitude_1 = require("@civ-clone/base-attitude");
const apart_1 = require("../../world/lib/apart");
const enemies_1 = require("./enemies");
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const dependencies_1 = require("./dependencies");
const defines_1 = require("../../tables/defines");
const hasMet_1 = require("./hasMet");
const power_1 = require("../../power/lib/power");
const leaders_1 = require("./leaders");
/** How far off a city still counts towards whether a war for it is worth having. */
const IN_REACH = 20;
/** Everybody else still in the game `player` is at war with, whether or not they've a city left. */
const atWarWith = (player, game) => (0, civilizations_1.civilizations)(game.players.entries(), game.rules).filter((other) => other !== player &&
    (0, hasMet_1.hasMet)(player, other, game) &&
    (0, enemies_1.areEnemies)(player, other, game));
exports.atWarWith = atWarWith;
/** And those of them with a city to fight for. */
const enemiesOf = (player, game) => (0, exports.atWarWith)(player, game).filter((other) => game.cities.getByPlayer(other).length > 0);
exports.enemiesOf = enemiesOf;
/** The wars `player` means to have, and those it's having of its own choice. */
const plansOf = (player, { interactions }) => interactions
    .getByPlayer(player)
    .filter((interaction) => interaction instanceof WarPlan_1.default && interaction.planner() === player);
exports.plansOf = plansOf;
/** What `player` has in mind for `other`, if it chose to fight them. */
const planFor = (player, other, game) => { var _a; return (_a = (0, exports.plansOf)(player, game).find((plan) => plan.against() === other)) !== null && _a !== void 0 ? _a : null; };
exports.planFor = planFor;
/** Whether the two ended a war so lately that neither may go back on it, or one gave the other what it asked for. */
const isPeaceSworn = (player, other, game) => (game.interactions
    .getByPlayers(player, other)
    .some((interaction) => interaction instanceof Declarations_1.War) &&
    (0, base_attitude_1.remembered)(game, player, other, attitude_1.TURNS.peace) <
        defines_1.defines.PEACE_TREATY_LENGTH) ||
    [
        [player, other],
        [other, player],
    ].some(([holder, toward]) => (0, base_attitude_1.remembered)(game, holder, toward, attitude_1.PEACE_PROMISED) > game.turn.value());
exports.isPeaceSworn = isPeaceSworn;
/** Neither of the two goes to war with the other for as long as a peace is kept. */
const promisePeace = (player, other, game) => (0, base_attitude_1.setRemembered)(game, player, other, attitude_1.PEACE_PROMISED, game.turn.value() + defines_1.defines.PEACE_TREATY_LENGTH);
exports.promisePeace = promisePeace;
/**
 * Whether it's for `player` to end a peace with `other`. It isn't for who serves somebody, nor with those on one side with
 *  them, nor where anybody on either side has sworn peace with one on the other.
 */
const mayBreakPeace = (player, other, game) => (0, vassals_1.masterOf)(player, game) === null &&
    !(0, vassals_1.areOneSide)(player, other, game) &&
    (0, vassals_1.sideOf)(player, game).every((one) => (0, vassals_1.sideOf)(other, game).every((each) => !(0, exports.isPeaceSworn)(one, each, game)));
exports.mayBreakPeace = mayBreakPeace;
/** Whether `player` may declare war on `other`. */
const mayDeclareWar = (player, other, game) => player !== other &&
    (0, hasMet_1.hasMet)(player, other, game) &&
    !(0, enemies_1.areEnemies)(player, other, game) &&
    (0, exports.mayBreakPeace)(player, other, game);
exports.mayDeclareWar = mayDeclareWar;
/** `player` declares war on `other`, if it may. */
const goToWar = (player, other, game) => {
    if (!(0, exports.mayDeclareWar)(player, other, game)) {
        return false;
    }
    (0, declareWar_1.declareWar)((0, dependencies_1.dependenciesOf)(game), player, other);
    return true;
};
exports.goToWar = goToWar;
/**
 * `player` has done to `other` what only an enemy would: where the two were at peace, that's as good as declaring war, and
 *  everybody takes it so.
 */
const breakPeace = (player, other, game) => {
    // But between those on one side it's only a wrong.
    if (!(0, enemies_1.areEnemies)(player, other, game) && !(0, vassals_1.areOneSide)(player, other, game)) {
        (0, declareWar_1.declareWar)((0, dependencies_1.dependenciesOf)(game), player, other);
    }
};
exports.breakPeace = breakPeace;
/** `player` and `other` stop fighting, and so does everybody on the side of either. */
const endWar = (player, other, game) => (0, vassals_1.sideOf)(player, game).forEach((one) => (0, vassals_1.sideOf)(other, game)
    .filter((each) => each !== one)
    .forEach((each) => (0, declareWar_1.makePeace)((0, dependencies_1.dependenciesOf)(game), one, each)));
exports.endWar = endWar;
/** `player` starts to get ready for a war with `other`. */
const plan = (player, other, aim, game) => game.interactions.register(new WarPlan_1.default(player, other, aim, game.rules, game.turn));
exports.plan = plan;
/** How strong `other` and all on its side are thought to be next to `player` and those on theirs, and whoever's with it: 1 for as strong. */
const oddsAgainst = (player, other, game, allies = []) => {
    const together = (players) => [...new Set(players.flatMap((each) => (0, vassals_1.sideOf)(each, game)))].reduce((total, each) => total + (0, power_1.powerOf)(each, game), 0);
    return together([other]) / Math.max(1, together([player, ...allies]));
};
exports.oddsAgainst = oddsAgainst;
/**
 * What there is for `player` to gain from a war with `other`: the cities of theirs close to its own, the bigger and nearer
 *  the better, and twice as much for each step colder it feels about them. Ours, not how the original weighs it.
 */
const warWorth = (player, other, game) => {
    const ours = game.cities.getByPlayer(player).map((city) => city.tile()), spoils = game.cities.getByPlayer(other).reduce((total, city) => {
        const near = Math.min(...ours.map((tile) => (0, apart_1.apart)(tile, city.tile()).across));
        return (total +
            Math.max(0, 1 - near / IN_REACH) *
                (3 + game.cityGrowth.getByCity(city).size()));
    }, 0);
    return (spoils *
        2 **
            (attitude_1.attitudeLevels.length -
                1 -
                attitude_1.attitudeLevels.indexOf((0, attitude_1.attitudeLevel)(player, other, game))));
};
exports.warWorth = warWorth;
/** What each city a side has counts for in what peace is worth to it, and each point of what's been won from it. */
const CITY_AT_STAKE = 25, BEATEN = 10;
/**
 * What peace with `other` is worth to `player`, in gold: more the more cities there are to lose, the worse the war has gone,
 *  and the stronger the other side is. Ours, not how the original weighs it.
 */
const peaceWorth = (player, other, game) => {
    const ours = (0, power_1.powerOf)(player, game), theirs = (0, power_1.powerOf)(other, game);
    return Math.floor((CITY_AT_STAKE * game.cities.getByPlayer(player).length +
        BEATEN * (0, base_attitude_1.remembered)(game, other, player, attitude_1.WAR_SUCCESS)) *
        // Twice as much as against somebody as strong, at the very worst.
        ((2 * theirs) / Math.max(1, ours + theirs)));
};
exports.peaceWorth = peaceWorth;
/**
 * What `player` would have from `other` for peace, in gold: nothing where it's about as dear to both, and below 0 where it's
 *  `player` that would pay.
 */
const peacePrice = (player, other, game) => {
    const [ours, theirs] = [
        (0, exports.peaceWorth)(player, other, game),
        (0, exports.peaceWorth)(other, player, game),
    ];
    return Math.max(ours, theirs) > 2 * Math.min(ours, theirs)
        ? theirs - ours
        : 0;
};
exports.peacePrice = peacePrice;
/** Whether `player`'s leader will hear of peace from `other` yet: sooner if the war goes badly, later if it was its own. */
const willTalk = (player, other, game) => {
    var _a;
    if (!(0, enemies_1.areEnemies)(player, other, game)) {
        return true;
    }
    const ours = 1 + (0, base_attitude_1.remembered)(game, player, other, attitude_1.WAR_SUCCESS), theirs = 1 + (0, base_attitude_1.remembered)(game, other, player, attitude_1.WAR_SUCCESS), wait = ((_a = (0, leaders_1.temperOf)(player).refuseToTalkWarThreshold) !== null && _a !== void 0 ? _a : 0) *
        ((0, exports.planFor)(player, other, game) !== null ? 2 : 1) *
        (theirs > 2 * ours ? 0.2 + (0.8 * 2 * ours) / theirs : 1);
    return (0, base_attitude_1.remembered)(game, player, other, attitude_1.TURNS.war) >= Math.floor(wait);
};
exports.willTalk = willTalk;
//# sourceMappingURL=wars.js.map