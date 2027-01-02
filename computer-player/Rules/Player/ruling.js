"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.placeCitizens = exports.civicsWanted = exports.WONDERS_ANYWAY = exports.CITIES_FOR_WONDERS = exports.GROWS_WITH = exports.RESERVE_PER_CITY = exports.RESERVE = void 0;
// What a computer player sees to for itself each turn: its civics, its state's religion, its rates, who works
//  where, and calling its Workers in from danger. This is ours, not how the original's decide.
const revolution_1 = require("../../../civics/lib/revolution");
const convert_1 = require("../../../religion/lib/convert");
const means_1 = require("../../lib/means");
const Build_1 = require("@civ-clone/core-city-build/Rules/Build");
const BuildWeight_1 = require("@civ-clone/base-leader-personality/Rules/Player/BuildWeight");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yields_1 = require("../../../world/Yields");
const Refuge_1 = require("../../Strategies/Refuge");
const Sieges_1 = require("../../Strategies/Sieges");
const Yields_2 = require("../../../city/Yields");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const Units_1 = require("../../../unit/Units");
const Settling_1 = require("../../lib/Settling");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const Wonder_1 = require("@civ-clone/core-wonder/Wonder");
const civicWorth_1 = require("../../lib/civicWorth");
const civics_1 = require("../../../civics/lib/civics");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const isHuman_1 = require("@civ-clone/base-difficulty/lib/isHuman");
const leaderTable_1 = require("../../../civilizations/leaderTable");
const religionTable_1 = require("../../../religion/religionTable");
const religions_1 = require("../../../religion/lib/religions");
const PlayerReligion_1 = require("../../../religion/PlayerReligion");
const placeWorkers_1 = require("@civ-clone/base-city-lifecycle/lib/placeWorkers");
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
const TradeRates_1 = require("../../../trade-rate/TradeRates");
const room_1 = require("../../lib/room");
/** How much better a civic has to be for each turn of Anarchy it takes, and a religion in cities more. */
const FOR_ANARCHY = 3;
/** And how much better with none at all, so that nobody goes to and fro between two as good as each other. */
const FOR_TROUBLE = 2;
/** What a player keeps back, and so much more for each city. */
exports.RESERVE = 20;
exports.RESERVE_PER_CITY = 5;
/** The food a city with room to grow has to spare each turn, where its tiles have it. */
exports.GROWS_WITH = 2;
/** What a point of production is worth beside one of commerce. */
const PRODUCTION = 2;
/** Nobody starts a Wonder with fewer cities than this, before this turn. */
exports.CITIES_FOR_WONDERS = 3;
exports.WONDERS_ANYWAY = 120;
/** The civics `player` would do best to take up now, if it's worth the Anarchy. */
const civicsWanted = (player, game) => {
    const now = (0, civics_1.civicsOf)(player, game), offered = (0, revolution_1.civicsToAdopt)(player, game);
    if (offered.length === 0) {
        return [];
    }
    const standing = (0, civicWorth_1.standingOf)(player, game), 
    // What's in force is set beside each of those that could take its place.
    given = new Map(now.map((civic) => [
        civic.civicOptionType,
        (0, civicWorth_1.civicWorth)(player, civic, game, standing),
    ])), better = Object.values(offered
        .map((civic) => {
        var _a;
        return ({
            civic,
            gain: (0, civicWorth_1.civicWorth)(player, civic, game, standing) -
                ((_a = given.get(civic.civicOptionType)) !== null && _a !== void 0 ? _a : 0),
        });
    })
        .filter(({ gain }) => gain > 0)
        .sort((a, b) => a.gain - b.gain)
        // The last of each kind is the best of it.
        .reduce((best, { civic: { civicOptionType, key }, gain }) => ({
        ...best,
        [civicOptionType]: { key, gain },
    }), {})), keys = better.map(({ key }) => key), gain = better.reduce((total, each) => total + each.gain, 0);
    return keys.length > 0 &&
        gain > FOR_TROUBLE + (0, revolution_1.anarchyToAdopt)(player, keys, game) * FOR_ANARCHY
        ? keys
        : [];
};
exports.civicsWanted = civicsWanted;
const chooseReligion = (player, game) => {
    var _a, _b, _c, _d, _e;
    const offered = (0, convert_1.religionsToAdopt)(player, game), favourite = (_d = (_c = (0, leaderTable_1.knownLeader)((_b = (_a = player.civilization()) === null || _a === void 0 ? void 0 : _a.leader()) !== null && _b !== void 0 ? _b : null)) === null || _c === void 0 ? void 0 : _c.entry) === null || _d === void 0 ? void 0 : _d.favoriteReligion, worth = (religion) => {
        const known = religion === null ? null : (0, religionTable_1.knownReligion)(religion.religion());
        return known === null
            ? 0
            : (0, religions_1.citiesWith)(known, game, player) *
                (known.entry.key === favourite ? 1.5 : 1);
    }, [best] = offered
        .filter((religion) => religion !== null)
        .sort((a, b) => worth(b) - worth(a)), current = (_e = game.extension(PlayerReligion_1.playerReligions).getByPlayer(player)) === null || _e === void 0 ? void 0 : _e.religion();
    if (best &&
        worth(best) >
            (current ? worth(current) + (0, convert_1.anarchyToConvert)(player, game) * 2 : 0)) {
        (0, convert_1.adoptReligion)(player, best, game);
    }
};
/**
 * All of `player`'s commerce goes to learning while there's gold put by for it, and as much as it can once its costs are
 *  paid while there isn't. None goes to culture or to spies.
 */
const setRates = (player, game) => {
    const rates = game.playerTradeRates.getByPlayer(player), commerce = (0, means_1.commerceOf)(player, game), cost = (0, means_1.costOf)(player, game), saved = game.playerTreasuries.getByPlayerAndType(player, Yields_2.Gold).value(), kept = exports.RESERVE + exports.RESERVE_PER_CITY * game.cities.getByPlayer(player).length, research = commerce <= 0 || saved > kept + cost * 3
        ? 100
        : Math.max(0, Math.floor(10 * (1 - cost / commerce)) * 10);
    rates.setAll([
        [TradeRates_1.Research, research],
        [TradeRates_1.Tax, 100 - research],
        ...rates
            .all()
            .map((rate) => rate.constructor)
            .filter((Rate) => Rate !== TradeRates_1.Research && Rate !== TradeRates_1.Tax)
            .map((Rate) => [Rate, 0]),
    ]);
};
/** Puts `city`'s citizens where they do most good for what it needs now. */
const placeCitizens = (city, game) => {
    const yields = city.yields();
    (0, placeWorkers_1.default)(city, {
        foodLeft: (0, reduceYields_1.reduceYield)(yields, Yields_1.Food),
        foodWanted: (0, room_1.roomFor)(yields) > 0 ? exports.GROWS_WITH : 0,
        judge: (made) => ({
            food: (0, reduceYields_1.reduceYield)(made, Yields_1.Food),
            worth: (0, reduceYields_1.reduceYield)(made, Yields_1.Production) * PRODUCTION + (0, reduceYields_1.reduceYield)(made, Yields_1.Trade),
        }),
    }, game);
};
exports.placeCitizens = placeCitizens;
const getRules = (game) => {
    const computers = new Criterion_1.default((player) => !(0, isBarbarian_1.default)(player) && !(0, isHuman_1.default)(player, game.clients));
    return [
        new TurnStart_1.default('civ4-computer-player:player/turn-start/rule', 
        // Once every city's state is settled for the turn, and a turn of any Anarchy is over (4000): one begun before that
        //  would be over as it began.
        new Priority_1.default(4001), computers, new Effect_1.default((player) => {
            const wanted = (0, exports.civicsWanted)(player, game);
            if (wanted.length > 0) {
                (0, revolution_1.adoptCivics)(player, wanted, game);
            }
            chooseReligion(player, game);
            (0, Refuge_1.callIn)(player, game);
            (0, Sieges_1.callOut)(player, game);
            // Nothing's made in Anarchy to go by, nor to spend.
            if ((0, civics_1.anarchyFor)(player, game) > 0) {
                return;
            }
            setRates(player, game);
            game.cities
                .getByPlayer(player)
                .forEach((city) => (0, exports.placeCitizens)(city, game));
        })),
        new BuildWeight_1.default('civ4-computer-player:player/build-weight/cities-before-wonders', new Criterion_1.default((player, item) => Object.prototype.isPrototypeOf.call(Wonder_1.default, item) &&
            game.turn.value() < exports.WONDERS_ANYWAY &&
            game.cities.getByPlayer(player).length < exports.CITIES_FOR_WONDERS), new Effect_1.default(() => 0)),
        // A city doesn't grow while it builds Settlers, so one person alone makes them slowly.
        new Build_1.Build('civ4-computer-player:city/build/settlers', Units_1.Settlers, new Criterion_1.default((city) => !(0, isHuman_1.default)(city.player(), game.clients)), new Criterion_1.default((city, item) => item === Units_1.Settlers), new Effect_1.default((city) => new Criterion_1.default(() => game.cityGrowth.getByCity(city).size() >= Settling_1.SETTLING_SIZE))),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=ruling.js.map