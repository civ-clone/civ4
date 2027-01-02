"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.feelsAtLeast = exports.worstEnemyOf = exports.attitudeLevel = exports.levelFor = exports.attitudeOf = exports.PEACE_PROMISED = exports.attitudeReasons = exports.shareWar = exports.shareFavouriteCivic = exports.TRADE = exports.WAR_SUCCESS = exports.TURNS = exports.attitudeLevels = void 0;
const vassals_1 = require("../../vassals/lib/vassals");
const power_1 = require("../../power/lib/power");
const base_attitude_1 = require("@civ-clone/base-attitude");
const religions_1 = require("../../religion/lib/religions");
const land_1 = require("./land");
const enemies_1 = require("./enemies");
const hasMet_1 = require("./hasMet");
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const civics_1 = require("../../civics/lib/civics");
const isHuman_1 = require("@civ-clone/base-difficulty/lib/isHuman");
const level_1 = require("../../difficulty/level");
const score_1 = require("../../score/lib/score");
const leaders_1 = require("./leaders");
/** The levels, the coldest first. */
exports.attitudeLevels = [
    'Furious',
    'Annoyed',
    'Cautious',
    'Pleased',
    'Friendly',
];
/** What's counted of the turns two have been something to each other, as against what one did. */
exports.TURNS = {
    war: 'turns-at-war',
    peace: 'turns-at-peace',
    sameReligion: 'turns-of-one-religion',
    otherReligion: 'turns-of-another-religion',
    favouriteCivic: 'turns-of-our-favourite-civic',
    openBorders: 'turns-of-open-borders',
    sharedWar: 'turns-at-war-together',
};
/** How much the better of it `holder` has had in battles with somebody, in the war they're at or were last. */
exports.WAR_SUCCESS = 'war-success';
/** What `holder` has had of somebody, all told, by what it was worth to them, and what somebody gave whoever `holder` liked least. */
exports.TRADE = {
    given: 'worth-given',
    traded: 'worth-traded',
    givenToEnemy: 'worth-given-to-our-enemy',
    tradedToEnemy: 'worth-traded-to-our-enemy',
    /** And the gold `holder` has given them, which there's only so much more of to come. */
    goldGiven: 'gold-given',
};
// The most that trade counts for, and how much gold it has to have been worth for each of it, for each turn they've known
//  each other: twice that to an enemy, and a third of what the enemy paid for. The original asks for twice as much, of
//  something it reckons at 2 for each piece of gold.
// The most that somebody's having vassals counts against them.
const MOST_FOR_VASSALS = 6;
const MOST_FOR_TRADE = 4, WORTH_EACH = 2.5;
// What each turn of something counts for, by the table: `divisor` of them for each point, as far as `limit`.
const over = (turns, divisor = 0, limit = 0) => divisor === 0
    ? 0
    : Math.max(-Math.abs(limit), Math.min(Math.abs(limit), Math.trunc(turns / divisor)));
/** How warlike a leader is at heart: the higher, the less so. The original adds a little luck as a game begins. */
const peaceable = ({ basePeaceWeight, peaceWeightRand }) => (basePeaceWeight !== null && basePeaceWeight !== void 0 ? basePeaceWeight : 0) + Math.floor((peaceWeightRand !== null && peaceWeightRand !== void 0 ? peaceWeightRand : 0) / 2);
const ranks = new WeakMap();
// Everybody by their score, the highest first, as it was when this turn was first asked about.
const ranked = (game) => {
    const turn = game.turn.value(), known = ranks.get(game.players);
    if ((known === null || known === void 0 ? void 0 : known.turn) === turn) {
        return known.of;
    }
    const scores = (0, civilizations_1.civilizations)(game.players.entries(), game.rules).map((player) => [player, (0, score_1.runningScore)(player, game)]), of = scores
        .sort(([, one], [, other]) => other - one)
        .map(([player]) => player);
    ranks.set(game.players, { of, turn });
    return of;
};
const rankReasons = (holder, toward, temper, game) => {
    var _a, _b;
    const order = ranked(game), [ours, theirs] = [holder, toward].map((player) => order.indexOf(player));
    if (ours < 0 || theirs < 0) {
        return [];
    }
    const ahead = ours - theirs;
    return [
        {
            cause: 'rank',
            value: Math.trunc(((ahead > 0
                ? (_a = temper.worseRankDifferenceAttitudeChange) !== null && _a !== void 0 ? _a : 0
                : (_b = temper.betterRankDifferenceAttitudeChange) !== null && _b !== void 0 ? _b : 0) *
                Math.abs(ahead)) /
                (order.length + 1)),
        },
        {
            cause: 'both-behind',
            value: Math.min(ours, theirs) >= Math.floor(order.length / 2) ? 1 : 0,
        },
    ];
};
const religionReasons = (holder, toward, temper, game) => {
    var _a, _b;
    const [ours, theirs] = [holder, toward].map((player) => (0, religions_1.stateReligionOf)(player, game));
    if (ours === null || theirs === null) {
        return [];
    }
    const atItsHeart = game.cities
        .getByPlayer(holder)
        .some((city) => (0, religions_1.isHolyCity)(city, ours, game))
        ? 1
        : 0;
    return [
        ours === theirs
            ? {
                cause: 'same-religion',
                value: ((_a = temper.sameReligionAttitudeChange) !== null && _a !== void 0 ? _a : 0) +
                    atItsHeart +
                    over((0, base_attitude_1.remembered)(game, holder, toward, exports.TURNS.sameReligion), temper.sameReligionAttitudeDivisor, temper.sameReligionAttitudeChangeLimit),
            }
            : {
                cause: 'other-religion',
                value: ((_b = temper.differentReligionAttitudeChange) !== null && _b !== void 0 ? _b : 0) -
                    atItsHeart +
                    over((0, base_attitude_1.remembered)(game, holder, toward, exports.TURNS.otherReligion), temper.differentReligionAttitudeDivisor, temper.differentReligionAttitudeChangeLimit),
            },
    ];
};
/** Whether both have the civic `holder`'s leader likes best. */
const shareFavouriteCivic = (holder, toward, game) => {
    const favourite = (0, leaders_1.temperOf)(holder).favoriteCivic;
    return (favourite !== undefined &&
        [holder, toward].every((player) => (0, civics_1.hasCivic)(player, ({ key }) => key === favourite, game)));
};
exports.shareFavouriteCivic = shareFavouriteCivic;
/** Whether the two are at war with the same somebody, and not with each other. */
const shareWar = (player, other, game) => !(0, enemies_1.areEnemies)(player, other, game) &&
    (0, civilizations_1.civilizations)(game.players.entries(), game.rules).some((third) => third !== player &&
        third !== other &&
        // Nobody's at peace with whoever they've yet to meet, but that's no war.
        [player, other].every((each) => (0, hasMet_1.hasMet)(each, third, game) && (0, enemies_1.areEnemies)(each, third, game)));
exports.shareWar = shareWar;
// Somebody who gives more than they get is thought well of, and somebody who deals with whoever it likes least is not.
const tradeReasons = (holder, toward, game) => {
    const worth = (cause, of = holder, by = toward) => (0, base_attitude_1.remembered)(game, of, by, cause), each = ((0, hasMet_1.turnsSinceMet)(holder, toward, game) + 1) * WORTH_EACH, counted = (value) => Math.max(0, Math.min(MOST_FOR_TRADE, Math.trunc(value)));
    return [
        {
            cause: 'fair-trade',
            value: counted((worth(exports.TRADE.given) +
                Math.max(0, worth(exports.TRADE.traded) - worth(exports.TRADE.traded, toward, holder))) /
                each),
        },
        {
            cause: 'trade-with-our-enemy',
            value: 0 -
                counted((worth(exports.TRADE.givenToEnemy) +
                    Math.trunc(worth(exports.TRADE.tradedToEnemy) / 3)) /
                    (each * 2)),
        },
    ];
};
/** How much the strength of those who serve `toward` is held against them, by how much of everybody's it is. */
const resentment = (holder, toward, game) => {
    const vassals = (0, vassals_1.vassalsOf)(toward, game);
    if (vassals.length === 0 || vassals.includes(holder)) {
        return 0;
    }
    const strength = (players) => players.reduce((total, player) => total + (0, power_1.powerOf)(player, game), 0);
    return Math.floor((MOST_FOR_VASSALS * strength(vassals)) /
        Math.max(1, strength((0, civilizations_1.civilizations)(game.players.entries(), game.rules))));
};
/** Everything `holder`'s leader has for and against `toward`, and what each counts for, but for what counts for nothing. */
const attitudeReasons = (holder, toward, game) => {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j;
    const temper = (0, leaders_1.temperOf)(holder), atWar = (0, enemies_1.areEnemies)(holder, toward, game), turns = (cause) => (0, base_attitude_1.remembered)(game, holder, toward, cause), lost = (0, land_1.landLostTo)(holder, toward, game), percents = (_a = temper.memoryAttitudePercents) !== null && _a !== void 0 ? _a : {}, between = [];
    if (!(0, isHuman_1.default)(toward, game.clients)) {
        const theirs = (0, leaders_1.temperOf)(toward);
        between.push({
            cause: 'alike',
            value: 4 - Math.abs(peaceable(temper) - peaceable(theirs)),
        }, {
            cause: 'warmongers',
            value: Math.min((_b = temper.warmongerRespect) !== null && _b !== void 0 ? _b : 0, (_c = theirs.warmongerRespect) !== null && _c !== void 0 ? _c : 0),
        });
    }
    return [
        {
            cause: 'leader',
            value: ((_d = temper.baseAttitude) !== null && _d !== void 0 ? _d : 0) +
                ((_e = (0, level_1.levelOf)(toward, game.difficulty, game.clients).attitudeChange) !== null && _e !== void 0 ? _e : 0),
        },
        ...between,
        ...rankReasons(holder, toward, temper, game),
        {
            cause: 'lost-war',
            value: (0, base_attitude_1.remembered)(game, toward, holder, exports.WAR_SUCCESS) > turns(exports.WAR_SUCCESS)
                ? (_f = temper.lostWarAttitudeChange) !== null && _f !== void 0 ? _f : 0
                : 0,
        },
        {
            cause: 'close-borders',
            value: Math.trunc((((_g = temper.closeBordersAttitudeChange) !== null && _g !== void 0 ? _g : 0) *
                (Math.min(60, 3 * lost) +
                    ((0, land_1.shareLand)(holder, toward, game) ? 40 : 0))) /
                100),
        },
        {
            cause: 'war',
            value: (atWar ? -3 : 0) +
                over(turns(exports.TURNS.war), temper.atWarAttitudeDivisor, temper.atWarAttitudeChangeLimit),
        },
        {
            cause: 'peace',
            value: over(turns(exports.TURNS.peace), temper.atPeaceAttitudeDivisor, temper.atPeaceAttitudeChangeLimit),
        },
        ...religionReasons(holder, toward, temper, game),
        {
            cause: 'open-borders',
            value: atWar
                ? 0
                : over(turns(exports.TURNS.openBorders), temper.openBordersAttitudeDivisor, temper.openBordersAttitudeChangeLimit),
        },
        {
            cause: 'war-together',
            value: atWar
                ? 0
                : ((0, exports.shareWar)(holder, toward, game)
                    ? (_h = temper.shareWarAttitudeChange) !== null && _h !== void 0 ? _h : 0
                    : 0) +
                    over(turns(exports.TURNS.sharedWar), temper.shareWarAttitudeDivisor, temper.shareWarAttitudeChangeLimit),
        },
        {
            cause: 'favourite-civic',
            value: (0, exports.shareFavouriteCivic)(holder, toward, game)
                ? ((_j = temper.favoriteCivicAttitudeChange) !== null && _j !== void 0 ? _j : 0) +
                    over(turns(exports.TURNS.favouriteCivic), temper.favoriteCivicAttitudeDivisor, temper.favoriteCivicAttitudeChangeLimit)
                : 0,
        },
        ...tradeReasons(holder, toward, game),
        { cause: 'vassals', value: -resentment(holder, toward, game) },
        ...(0, base_attitude_1.memoriesOf)(game, holder, toward)
            .filter((entry) => percents[entry.cause()] !== undefined)
            .map((entry) => ({
            cause: entry.cause(),
            value: Math.trunc((entry.value() * percents[entry.cause()]) / 100),
        })),
    ].filter(({ value }) => value !== 0);
};
exports.attitudeReasons = attitudeReasons;
/** What somebody promised `holder`'s peace by giving it what it asked for is remembered by: the turn it's until. */
exports.PEACE_PROMISED = 'peace-promised-until';
/** How `holder` feels about `toward`, all told. Whoever serves somebody of their own accord thinks nobody better. */
const attitudeOf = (holder, toward, game) => (0, vassals_1.servesGladly)(holder, toward, game)
    ? 100
    : Math.max(-100, Math.min(100, (0, exports.attitudeReasons)(holder, toward, game).reduce((total, { value }) => total + value, 0)));
exports.attitudeOf = attitudeOf;
/** What a feeling is called. */
const levelFor = (attitude) => attitude >= 10
    ? 'Friendly'
    : attitude >= 3
        ? 'Pleased'
        : attitude <= -10
            ? 'Furious'
            : attitude <= -3
                ? 'Annoyed'
                : 'Cautious';
exports.levelFor = levelFor;
/** What `holder`'s feeling about `toward` is called. */
const attitudeLevel = (holder, toward, game) => (0, exports.levelFor)((0, exports.attitudeOf)(holder, toward, game));
exports.attitudeLevel = attitudeLevel;
/** Whoever `holder`'s leader likes least of all it has met, if it has anything against any of them. */
const worstEnemyOf = (holder, game) => {
    var _a, _b;
    return (_b = (_a = (0, civilizations_1.civilizations)(game.players.entries(), game.rules)
        .filter((other) => other !== holder && (0, hasMet_1.hasMet)(holder, other, game))
        .map((other) => [other, (0, exports.attitudeOf)(holder, other, game)])
        .filter(([, attitude]) => ['Annoyed', 'Furious'].includes((0, exports.levelFor)(attitude)))
        .sort(([, one], [, other]) => one - other)[0]) === null || _a === void 0 ? void 0 : _a[0]) !== null && _b !== void 0 ? _b : null;
};
exports.worstEnemyOf = worstEnemyOf;
/** Whether `holder` feels at least `level` about `toward`. */
const feelsAtLeast = (holder, toward, level, game) => exports.attitudeLevels.indexOf((0, exports.attitudeLevel)(holder, toward, game)) >=
    exports.attitudeLevels.indexOf(level);
exports.feelsAtLeast = feelsAtLeast;
exports.default = exports.attitudeLevel;
//# sourceMappingURL=attitude.js.map