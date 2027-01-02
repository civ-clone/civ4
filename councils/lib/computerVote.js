"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.computerVote = exports.wouldPropose = void 0;
const vassals_1 = require("../../vassals/lib/vassals");
const attitude_1 = require("../../diplomacy/lib/attitude");
const wars_1 = require("../../diplomacy/lib/wars");
const civics_1 = require("../../civics/lib/civics");
const kinds_1 = require("./kinds");
const civics_2 = require("../../tables/civics");
const enemies_1 = require("../../diplomacy/lib/enemies");
const weapons_1 = require("../../nuclear/lib/weapons");
const civicWorth_1 = require("../../computer-player/lib/civicWorth");
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const borders_1 = require("../../diplomacy/lib/borders");
const isHuman_1 = require("@civ-clone/base-difficulty/lib/isHuman");
const score_1 = require("../../score/lib/score");
const trading_1 = require("../../diplomacy/lib/trading");
const base_attitude_1 = require("@civ-clone/base-attitude");
const routes_1 = require("../../trade/lib/routes");
const stopTrading_1 = require("../../diplomacy/lib/stopTrading");
const leaders_1 = require("../../diplomacy/lib/leaders");
const inForce_1 = require("./inForce");
const openBorders_1 = require("../../diplomacy/Rules/Player/openBorders");
// How a computer player votes, as Beyond the Sword's do.
/** How much better a leader has to like somebody than this to have them win the game, or head a council. */
const LIKED_TO_WIN = 7, LIKED_TO_LEAD = 0;
/** How much more land than whoever asks somebody has before they'd sooner win the war than end it, in percent. */
const FAR_LARGER = 250;
const feels = (player, other, game) => attitude_1.attitudeLevels.indexOf((0, attitude_1.attitudeLevel)(player, other, game));
const CAUTIOUS = attitude_1.attitudeLevels.indexOf('Cautious');
/** Whether `player` likes `other` too well for what it does only to those it thinks no more of than the table says. */
const likesTooWell = (player, other, what, game) => {
    const most = (0, leaders_1.temperOf)(player)[what];
    return (most !== undefined &&
        feels(player, other, game) > attitude_1.attitudeLevels.indexOf(most));
};
const ofCivics = (player, forced, game) => {
    const own = (0, civics_1.civicsOf)(player, game), standing = (0, civicWorth_1.standingOf)(player, game), worth = (civic) => (0, civicWorth_1.civicWorth)(player, civic, game, standing), 
    // How much better the best of its kind they could have is, next to what it's worth itself: 0.2 for a fifth. Upkeep can
    //  make one worth less than nothing.
    better = Math.max(0, ...forced
        .filter((civic) => !own.includes(civic))
        .map((civic) => {
        const value = worth(civic), best = Math.max(value, ...civics_2.civics
            .filter((other) => other.civicOptionType === civic.civicOptionType &&
            (0, civics_1.mayChoose)(player, other, game))
            .map(worth));
        return best === value ? 0 : (best - value) / Math.abs(value);
    }));
    return better <= 0.2
        ? { favours: true }
        : { defies: better > 0.4 + game.rng() * 1.2, favours: false };
};
const ofNuclearWeapons = (player, game) => {
    var _a;
    const everybody = (0, civilizations_1.civilizations)(game.players.entries(), game.rules), weaponsOf = (each) => game.units.getByPlayer(each).filter((unit) => (0, weapons_1.blastOf)(unit) !== null), shieldOf = (each) => (0, weapons_1.defenceOf)([each], game), ours = weaponsOf(player).length, temper = (0, leaders_1.temperOf)(player), 
    // Whoever's safe from them, and has them, has the most to lose.
    only = ours > 0 &&
        shieldOf(player) > 0 &&
        !everybody.some((other) => other !== player && shieldOf(other) > 0), threshold = (Math.floor(shieldOf(player) / 3) + temper.buildUnitProb) *
        Math.max(1, (_a = temper.warmongerRespect) !== null && _a !== void 0 ? _a : 0) *
        (only ? 2 : 1), average = everybody.reduce((total, each) => total + weaponsOf(each).length, 0) /
        everybody.length, favours = Math.floor(game.rng() * 100) > threshold && ours >= Math.floor(average);
    return { defies: !favours && ours > 0 && game.rng() * 3 < 1, favours };
};
const ofPeace = (player, about, head, proposes, game) => {
    const wars = (0, wars_1.atWarWith)(about, game), winning = wars.filter((enemy) => (0, base_attitude_1.remembered)(game, enemy, about, attitude_1.WAR_SUCCESS) <
        (0, base_attitude_1.remembered)(game, about, enemy, attitude_1.WAR_SUCCESS)).length, losing = wars.length - winning, chosen = wars.filter((enemy) => (0, wars_1.planFor)(about, enemy, game) !== null).length, 
    // It'd sooner fight on against somebody who wants peace far more than it does, or who can't be asked.
    wouldStop = () => !(0, isHuman_1.isHuman)(about, game.clients) &&
        (0, wars_1.peaceWorth)(player, about, game) <= 2 * (0, wars_1.peaceWorth)(about, player, game) &&
        (head === null ||
            head === player ||
            ((0, score_1.landOf)(player, game) * 100) / Math.max(20, (0, score_1.landOf)(head, game)) <=
                FAR_LARGER), favours = about === player
        ? losing >= chosen && winning < losing
        : (0, enemies_1.areEnemies)(player, about, game)
            ? (proposes || wouldStop()) && winning > losing
            : feels(player, about, game) >= CAUTIOUS
                ? losing > winning
                : winning > losing;
    return { defies: !favours && winning > 0 && game.rng() < 0.5, favours };
};
const ofEmbargo = (player, about, game) => {
    if (about === player) {
        return { defies: true, favours: false };
    }
    return {
        favours: (0, stopTrading_1.sharedBy)(player, about, game).length > 0
            ? !(0, trading_1.refusesFor)(player, about, 'stopTradingRefuseAttitudeThreshold', game) &&
                !likesTooWell(player, about, 'stopTradingThemRefuseAttitudeThreshold', game) &&
                feels(player, about, game) <= CAUTIOUS
            : feels(player, about, game) < CAUTIOUS,
    };
};
const ofWar = (player, about, head, proposes, game) => {
    const would = () => head !== null &&
        (0, wars_1.atWarWith)(player, game).length === 0 &&
        !(0, trading_1.refusesFor)(player, head, 'declareWarRefuseAttitudeThreshold', game) &&
        !likesTooWell(player, about, 'declareWarThemRefuseAttitudeThreshold', game);
    return {
        favours: about !== player &&
            ((0, enemies_1.areEnemies)(player, about, game) ||
                ((proposes || would()) && feels(player, about, game) < CAUTIOUS)),
    };
};
const opinionOf = (player, motion, { council, members }, proposes, game) => {
    const vote = (0, inForce_1.voteCalled)(motion.kind()), about = motion.player(), head = council.head();
    if (vote.forceCivics) {
        return ofCivics(player, Object.keys(vote.forceCivics).map((key) => (0, civics_1.civicCalled)(key)), game);
    }
    if (vote.tradeRoutes) {
        // Whoever has more cities than most gives away less than they get by not having it.
        return {
            favours: game.cities.getByPlayer(player).length <=
                Math.floor((game.cities.filter((city) => !city.destroyed()).length * 2) /
                    ((0, civilizations_1.civilizations)(game.players.entries(), game.rules).length + 1)),
        };
    }
    if (vote.noNukes) {
        return ofNuclearWeapons(player, game);
    }
    if (vote.freeTrade) {
        const cities = game.cities.getByPlayer(player), others = (0, civilizations_1.civilizations)(game.players.entries(), game.rules).filter((other) => other !== player), citiesOf = (players) => players.reduce((total, other) => total + game.cities.getByPlayer(other).length, 0), open = others.filter((other) => (0, borders_1.haveOpenBorders)(player, other, game));
        return {
            favours: citiesOf(open) <
                cities.reduce((total, city) => total + (0, routes_1.routesIn)(city, game), 0) &&
                citiesOf(others.filter((other) => !open.includes(other))) > 0,
        };
    }
    if (vote.openBorders) {
        return {
            favours: members.every((other) => other === player || (0, openBorders_1.wouldOpenBorders)(player, other, game)),
        };
    }
    if (vote.forcePeace) {
        return ofPeace(player, about, head, proposes, game);
    }
    if (vote.forceNoTrade) {
        return ofEmbargo(player, about, game);
    }
    if (vote.forceWar) {
        return ofWar(player, about, head, proposes, game);
    }
    return about === player
        ? { defies: game.rng() * 3 < 1, favours: false }
        : {
            favours: motion.other() === player ||
                feels(player, about, game) < feels(player, motion.other(), game),
        };
};
/** Whether `player`, who heads the council, would put `motion` to it. */
const wouldPropose = (player, motion, chamber, game) => (0, kinds_1.isForSomebody)((0, inForce_1.voteCalled)(motion.kind())) ||
    opinionOf(player, motion, chamber, true, game).favours;
exports.wouldPropose = wouldPropose;
/** How `player` votes on `motion`. */
const computerVote = (player, motion, chamber, game) => {
    var _a, _b;
    const vote = (0, inForce_1.voteCalled)(motion.kind()), head = chamber.council.head();
    if ((0, kinds_1.isForSomebody)(vote)) {
        const { candidates } = chamber;
        const master = (0, vassals_1.masterOf)(player, game);
        return candidates.includes(player)
            ? player
            : master !== null && candidates.includes(master)
                ? master
                : (_b = (_a = candidates
                    .map((candidate) => [
                    candidate,
                    (0, attitude_1.attitudeOf)(player, candidate, game),
                ])
                    .filter(([, liked]) => liked > (vote.victory ? LIKED_TO_WIN : LIKED_TO_LEAD))
                    .sort(([, one], [, other]) => other - one)[0]) === null || _a === void 0 ? void 0 : _a[0]) !== null && _b !== void 0 ? _b : 'abstain';
    }
    // Whoever heads it stands by what they put, and so do their friends.
    if (head !== null &&
        (head === player || (0, attitude_1.attitudeLevel)(player, head, game) === 'Friendly')) {
        return 'yes';
    }
    const { defies = false, favours } = opinionOf(player, motion, chamber, false, game);
    return favours
        ? 'yes'
        : defies && (0, kinds_1.mayDefy)(player, motion, chamber, game)
            ? 'never'
            : 'no';
};
exports.computerVote = computerVote;
exports.default = exports.computerVote;
//# sourceMappingURL=computerVote.js.map