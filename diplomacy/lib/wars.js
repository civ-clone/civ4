"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.willTalk = exports.peaceWorth = exports.warWorth = exports.oddsAgainst = exports.plan = exports.endWar = exports.goToWar = exports.mayDeclareWar = exports.isPeaceSworn = exports.planFor = exports.plansOf = exports.enemiesOf = void 0;
const Declarations_1 = require("@civ-clone/library-diplomacy/Declarations");
const attitude_1 = require("./attitude");
const WarPlan_1 = require("../WarPlan");
const declareWar_1 = require("@civ-clone/base-diplomacy/lib/declareWar");
const base_attitude_1 = require("@civ-clone/base-attitude");
const apart_1 = require("../../world/lib/apart");
const enemies_1 = require("./enemies");
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const defines_1 = require("../../tables/defines");
const hasMet_1 = require("./hasMet");
const score_1 = require("../../score/lib/score");
const power_1 = require("../../power/lib/power");
const leaders_1 = require("./leaders");
/** How far off a city still counts towards whether a war for it is worth having. */
const IN_REACH = 20;
const dependenciesOf = ({ interactions, rules, turn }) => ({
    interactionRegistry: interactions,
    ruleRegistry: rules,
    turn,
});
/** Everybody else still in the game `player` is at war with. */
const enemiesOf = (player, game) => (0, civilizations_1.civilizations)(game.players.entries(), game.rules).filter((other) => other !== player &&
    (0, hasMet_1.hasMet)(player, other, game) &&
    game.cities.getByPlayer(other).length > 0 &&
    (0, enemies_1.areEnemies)(player, other, game));
exports.enemiesOf = enemiesOf;
/** The wars `player` means to have, and those it's having of its own choice. */
const plansOf = (player, { interactions }) => interactions
    .getByPlayer(player)
    .filter((interaction) => interaction instanceof WarPlan_1.default && interaction.planner() === player);
exports.plansOf = plansOf;
/** What `player` has in mind for `other`, if it chose to fight them. */
const planFor = (player, other, game) => { var _a; return (_a = (0, exports.plansOf)(player, game).find((plan) => plan.against() === other)) !== null && _a !== void 0 ? _a : null; };
exports.planFor = planFor;
/** Whether the two signed a peace to end a war so lately that neither may go back on it. */
const isPeaceSworn = (player, other, { interactions, turn }) => {
    const between = interactions.getByPlayers(player, other);
    return (between.some((interaction) => interaction instanceof Declarations_1.War) &&
        between.some((interaction) => interaction instanceof Declarations_1.Peace &&
            interaction.active() &&
            turn.value() - interaction.when() < defines_1.defines.PEACE_TREATY_LENGTH));
};
exports.isPeaceSworn = isPeaceSworn;
/** Whether `player` may declare war on `other`. */
const mayDeclareWar = (player, other, game) => player !== other &&
    (0, hasMet_1.hasMet)(player, other, game) &&
    !(0, enemies_1.areEnemies)(player, other, game) &&
    !(0, exports.isPeaceSworn)(player, other, game);
exports.mayDeclareWar = mayDeclareWar;
/** `player` declares war on `other`, if it may. */
const goToWar = (player, other, game) => {
    if (!(0, exports.mayDeclareWar)(player, other, game)) {
        return false;
    }
    (0, declareWar_1.declareWar)(dependenciesOf(game), player, other);
    return true;
};
exports.goToWar = goToWar;
/** `player` and `other` stop fighting. */
const endWar = (player, other, game) => (0, declareWar_1.makePeace)(dependenciesOf(game), player, other);
exports.endWar = endWar;
/** `player` starts to get ready for a war with `other`. */
const plan = (player, other, aim, game) => game.interactions.register(new WarPlan_1.default(player, other, aim, game.rules, game.turn));
exports.plan = plan;
/** How strong `other` is thought to be next to `player`, and whoever's with it: 1 for as strong. */
const oddsAgainst = (player, other, game, allies = []) => (0, power_1.powerOf)(other, game) /
    Math.max(1, [player, ...allies].reduce((total, each) => total + (0, power_1.powerOf)(each, game), 0));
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
/**
 * What peace with `other` is worth to `player`, in gold: more the more there is to lose, the worse the war has gone, and the
 *  stronger the other side is, and less to somebody well on the way to all they have.
 */
const peaceWorth = (player, other, game) => {
    const both = [player, other], ours = Math.max(1, (0, power_1.powerOf)(player, game)), theirs = Math.max(1, (0, power_1.powerOf)(other, game)), stake = 100 +
        3 *
            both.reduce((total, each) => total + game.cities.getByPlayer(each).length, 0) +
        both.reduce((total, each) => total + (0, score_1.peopleOf)(each, game), 0) +
        20 * (0, base_attitude_1.remembered)(game, other, player, attitude_1.WAR_SUCCESS), land = both.map((each) => Math.max(1, (0, score_1.landOf)(each, game)));
    return Math.floor(((stake * (theirs + 10)) / (ours + theirs + 10)) *
        (ours > 1.2 * theirs && land[0] > 1.2 * land[1]
            ? (0.9 * land[1]) / land[0]
            : 1) *
        (both.some((each) => {
            var _a;
            return ((_a = (0, exports.planFor)(each, each === player ? other : player, game)) === null || _a === void 0 ? void 0 : _a.aim()) ===
                'total';
        })
            ? 2
            : 1));
};
exports.peaceWorth = peaceWorth;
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