"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.wouldLeave = exports.wouldTakeIn = exports.wouldSurrender = exports.wouldServe = exports.mayRevolt = void 0;
const attitude_1 = require("../../diplomacy/lib/attitude");
const wars_1 = require("../../diplomacy/lib/wars");
const victory_1 = require("../../game-end/lib/victory");
const score_1 = require("../../score/lib/score");
const enemies_1 = require("../../diplomacy/lib/enemies");
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const defines_1 = require("../../tables/defines");
const become_1 = require("./become");
const power_1 = require("../../power/lib/power");
const base_attitude_1 = require("@civ-clone/base-attitude");
const land_1 = require("../../diplomacy/lib/land");
const leaders_1 = require("../../diplomacy/lib/leaders");
const Vassalage_1 = require("../Vassalage");
const vassals_1 = require("./vassals");
/** How much stronger than they are somebody has to think themselves to fight on, in percent, where they'd else be a vassal. */
const FIGHTS_ON = 140;
/** For how long a war goes on before anybody thinks of giving in, and somebody serves before they think of leaving. */
const AFTER = 10;
/** How near the land or the people it takes to dominate the world somebody is before they'd sooner have it themselves. */
const CLOSE = 0.75;
const numberOf = (value) => attitude_1.attitudeLevels.indexOf((value !== null && value !== void 0 ? value : 'Cautious'));
/** Whether a vassal of `master`'s may go free of them: they've lost too much while they served, or are half as great themselves. */
const mayRevolt = (player, game) => {
    const vassalage = game.extension(Vassalage_1.vassalages).getByVassal(player);
    return (vassalage !== null &&
        (100 * (0, score_1.landOf)(player, game) <
            defines_1.defines.VASSAL_REVOLT_OWN_LOSSES_FACTOR * vassalage.landThen() ||
            isHalfAsGreat(player, vassalage.master(), game)));
};
exports.mayRevolt = mayRevolt;
const isHalfAsGreat = (player, other, game) => 100 * (0, score_1.landOf)(player, game) >=
    defines_1.defines.FREE_VASSAL_LAND_PERCENT * (0, score_1.landOf)(other, game) &&
    100 * (0, score_1.peopleOf)(player, game) >=
        defines_1.defines.FREE_VASSAL_POPULATION_PERCENT * (0, score_1.peopleOf)(other, game);
/** What `player`'s leader feels about `other`, whether or not they serve them. */
const feelingFor = (player, other, game) => (0, attitude_1.attitudeReasons)(player, other, game).reduce((total, { value }) => total + value, 0);
/**
 * Whether `player`'s leader would sooner serve `master` than stand alone, or go on serving them: if it's weak beside everybody, and
 *  beside them, and not near to having the world for itself. Giving in, it goes by how the war has gone. Otherwise it has to
 *  think well enough of them, more so the less it has to fear from its neighbours.
 */
const wouldServe = (player, master, game) => {
    var _a;
    const atWar = (0, enemies_1.areEnemies)(player, master, game), won = (by, from) => (0, base_attitude_1.remembered)(game, by, from, attitude_1.WAR_SUCCESS);
    if (atWar &&
        won(player, master) + 4 * defines_1.defines.WAR_SUCCESS_CITY_CAPTURING >
            won(master, player)) {
        return false;
    }
    const everybody = (0, civilizations_1.civilizations)(game.players.entries(), game.rules).filter((each) => game.cities.getByPlayer(each).length > 0), others = everybody.filter((each) => each !== player && each !== master), isOurWar = (other) => (0, wars_1.atWarWith)(player, game).includes(other), isTheirWar = (other) => (0, wars_1.atWarWith)(master, game).includes(other), serves = (0, vassals_1.masterOf)(player, game) === master;
    // Of those who serve them already there's none: their wars are the same.
    if (others.some((other) => isTheirWar(other) && !isOurWar(other)
        ? atWar
            ? (0, wars_1.isPeaceSworn)(player, other, game)
            : !(0, wars_1.mayBreakPeace)(player, other, game)
        : false)) {
        return false;
    }
    const ours = (0, power_1.powerOf)(player, game), theirs = (0, power_1.powerOf)(master, game);
    let average = everybody.reduce((total, each) => total + (0, power_1.powerOf)(each, game), 0) /
        Math.max(1, everybody.length), dread = theirs, warmth = 0;
    if (atWar) {
        const beatenBy = Math.max(10, won(master, player)), worstOfTheRest = Math.max(0, ...others.filter(isOurWar).map((other) => won(other, player))), 
        // Nobody gives in to one of several who hasn't done the most to beat them.
        held = Math.max(10, won(player, master)) +
            Math.max(0, worstOfTheRest - beatenBy);
        dread = (2 * theirs * beatenBy) / (beatenBy + held);
    }
    else if (!(0, land_1.shareLand)(player, master, game)) {
        dread = theirs / 2;
    }
    for (const other of others) {
        if (!(0, land_1.shareLand)(player, other, game)) {
            continue;
        }
        const power = (0, power_1.powerOf)(other, game);
        if (power > ours) {
            if (isTheirWar(other) && !isOurWar(other)) {
                return false;
            }
            average = (2 * average * power) / (power + ours);
            warmth += Math.floor((3 * power) / Math.max(1, ours)) - 2;
        }
        if (isOurWar(other) && !isTheirWar(other)) {
            average *= (ours + theirs) / Math.max(1, ours);
        }
    }
    const thinks = (ours *
        ((atWar ? FIGHTS_ON : 100) +
            ((_a = (0, leaders_1.temperOf)(player).vassalPowerModifier) !== null && _a !== void 0 ? _a : 0))) /
        100;
    if (thinks > average ||
        3 * thinks > 2 * dread ||
        isHalfAsGreat(player, master, game)) {
        return false;
    }
    const needs = (0, victory_1.dominationNeeds)(game), [own, them] = [player, master].map((each) => (0, victory_1.dominationOf)(each, game));
    if (own.land > CLOSE * needs.land || own.people > CLOSE * needs.people) {
        return false;
    }
    if (atWar) {
        return true;
    }
    const feeling = feelingFor(player, master, game);
    return (
    // Nor does anybody hand the world to somebody.
    (serves ||
        own.land + them.land <= CLOSE * needs.land ||
        own.people + them.people <= CLOSE * needs.people) &&
        (serves || (0, land_1.shareLand)(player, master, game)) &&
        (0, wars_1.planFor)(player, master, game) === null &&
        (0, attitude_1.levelFor)(feeling) !== 'Furious' &&
        attitude_1.attitudeLevels.indexOf((0, attitude_1.levelFor)(feeling + warmth)) >
            numberOf((0, leaders_1.temperOf)(player).vassalRefuseAttitudeThreshold));
};
exports.wouldServe = wouldServe;
/** Whether `player`'s leader has had enough of a war with `other` to give in to them. */
const wouldSurrender = (player, other, game) => (0, base_attitude_1.remembered)(game, player, other, attitude_1.TURNS.war) > AFTER &&
    (0, become_1.mayServe)(player, other, game) &&
    (0, exports.wouldServe)(player, other, game);
exports.wouldSurrender = wouldSurrender;
/** Whether a computer player takes somebody it's beating as its vassal, rather than finish them: not for a last city. Ours. */
const wouldTakeIn = (player, game) => game.cities.getByPlayer(player).length > 1;
exports.wouldTakeIn = wouldTakeIn;
/** Whether `player` is done with serving whoever they serve. Who gave in has to be able to, and who didn't has to want to. */
const wouldLeave = (player, game) => {
    const vassalage = game.extension(Vassalage_1.vassalages).getByVassal(player);
    return (vassalage !== null &&
        game.turn.value() - vassalage.began() > AFTER &&
        ((0, exports.mayRevolt)(player, game) ||
            (!vassalage.surrendered() &&
                !(0, exports.wouldServe)(player, vassalage.master(), game))));
};
exports.wouldLeave = wouldLeave;
//# sourceMappingURL=willing.js.map