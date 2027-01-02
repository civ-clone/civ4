"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const vassals_1 = require("../../../vassals/lib/vassals");
const attitude_1 = require("../../lib/attitude");
const wars_1 = require("../../lib/wars");
const means_1 = require("../../../computer-player/lib/means");
const Created_1 = require("@civ-clone/core-diplomacy/Rules/Interaction/Created");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const DeclaredWar_1 = require("@civ-clone/base-diplomacy/Rules/DeclaredWar");
const Defeated_1 = require("@civ-clone/core-player/Rules/Defeated");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yields_1 = require("../../../city/Yields");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Declarations_1 = require("@civ-clone/library-diplomacy/Declarations");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const isComputer_1 = require("../../lib/isComputer");
const level_1 = require("../../../difficulty/level");
const trading_1 = require("../../lib/trading");
const base_attitude_1 = require("@civ-clone/base-attitude");
const land_1 = require("../../lib/land");
const leaders_1 = require("../../lib/leaders");
/** How many turns a computer player gets ready for a war before it declares it. */
const READY_AFTER = {
    joined: 0,
    limited: 5,
    total: 10,
};
/** How many turns into a war of its own choosing a computer player thinks of calling it off. */
const HAD_ENOUGH_AFTER = {
    joined: 20,
    limited: 30,
    total: 40,
};
/** How many turns a war with a person, who may never ask for peace, keeps a computer player from choosing another. */
const KEPT_BUSY_FOR = HAD_ENOUGH_AFTER.total;
/** The most of its commerce a computer player may be paying out, for a war to be something it can afford. */
const AFFORDS_WAR_AT = 0.8;
/** When computer players go to war, and when two of them have had enough of one. How readily is each leader's own. */
const getRules = (game) => {
    const isOurs = (player) => (0, isComputer_1.isComputer)(player, game), 
    // Whether there's a way for a war between the two to be ended.
    mayEnd = (player, other) => isOurs(other) || (0, trading_1.mayAskForPeace)(player, other, game), 
    // One with a person that has gone on and on is theirs to end.
    dragsOn = (player, other) => !isOurs(other) &&
        (0, base_attitude_1.remembered)(game, player, other, attitude_1.TURNS.war) >= KEPT_BUSY_FOR, 
    // Once in `turns`, on average, as luck has it.
    once = (turns) => turns !== undefined && turns > 0 && game.rng() * turns < 1, 
    // The best of those `player` might go for, or nobody.
    best = (player, candidates) => {
        var _a, _b;
        return (_b = (_a = candidates
            .map((other) => [
            other,
            (0, wars_1.warWorth)(player, other, game),
        ])
            .filter(([, worth]) => worth > 0)
            .sort(([, one], [, other]) => other - one)[0]) === null || _a === void 0 ? void 0 : _a[0]) !== null && _b !== void 0 ? _b : null;
    }, 
    // Those `player`'s feelings about them don't hold it back from, this time. Nobody a person plays in a game where
    //  they can't ask for peace: there'd be no way to end it.
    fairGame = (player, held) => {
        var _a;
        const nerve = Math.max(0, Math.floor(game.rng() * 100) - held), probs = (_a = (0, leaders_1.temperOf)(player).noWarAttitudeProbs) !== null && _a !== void 0 ? _a : {};
        return (0, civilizations_1.civilizations)(game.players.entries(), game.rules).filter((other) => {
            var _a;
            return other !== player &&
                mayEnd(player, other) &&
                (0, wars_1.mayDeclareWar)(player, other, game) &&
                game.cities.getByPlayer(other).length > 0 &&
                nerve >= ((_a = probs[(0, attitude_1.attitudeLevel)(player, other, game)]) !== null && _a !== void 0 ? _a : 0);
        });
    }, within = (player, percent, allies = () => []) => (other) => (0, wars_1.oddsAgainst)(player, other, game, allies(other)) < (percent !== null && percent !== void 0 ? percent : 0) / 100, choose = (player) => {
        var _a;
        const temper = (0, leaders_1.temperOf)(player), isNear = (other) => (0, land_1.shareLand)(player, other, game), commerce = (0, means_1.commerceOf)(player, game);
        if ((0, means_1.costOf)(player, game) > AFFORDS_WAR_AT * commerce ||
            game.rng() * 100 >= (0, level_1.levelNumbers)(game.difficulty).aiDeclareWarProb ||
            game.rng() < 0.25) {
            return;
        }
        const settleOn = (other, aim) => {
            if (other !== null) {
                (0, wars_1.plan)(player, other, aim, game);
            }
        };
        if (once(temper.maxWarRand)) {
            const candidates = fairGame(player, 0);
            settleOn((_a = best(player, candidates.filter((other) => isNear(other) &&
                within(player, temper.maxWarNearbyPowerRatio)(other)))) !== null && _a !== void 0 ? _a : best(player, candidates.filter(within(player, temper.maxWarDistantPowerRatio))), 'total');
        }
        else if (once(temper.limitedWarRand)) {
            settleOn(best(player, fairGame(player, 10).filter((other) => isNear(other) &&
                within(player, temper.limitedWarPowerRatio)(other))), 'limited');
        }
        else if (once(temper.dogpileWarRand)) {
            settleOn(best(player, fairGame(player, 20).filter((other) => isNear(other) &&
                (0, wars_1.enemiesOf)(other, game).length > 0 &&
                within(player, 100, (victim) => (0, wars_1.enemiesOf)(victim, game))(other))), 'joined');
        }
    }, carryOut = (player) => (0, wars_1.plansOf)(player, game).forEach((each) => {
        const other = each.against();
        if ((0, wars_1.atWarWith)(player, game).includes(other) ||
            game.turn.value() - each.value() < READY_AFTER[each.aim()]) {
            return;
        }
        // Much may have changed since: they've grown, or become friends.
        if ((0, attitude_1.feelsAtLeast)(player, other, 'Friendly', game) ||
            (0, wars_1.oddsAgainst)(player, other, game, (0, wars_1.enemiesOf)(other, game)) > 1.2 ||
            !(0, wars_1.goToWar)(player, other, game)) {
            game.interactions.unregister(each);
        }
    }), 
    // Two computer players have a way out of it once both will hear of one. Whoever is much keener than the other pays for it,
    //  as far as they can.
    callOff = (player) => {
        const temper = (0, leaders_1.temperOf)(player);
        // Who serves somebody has no say in it, and a peace with whoever they serve is theirs too.
        if ((0, vassals_1.isVassal)(player, game)) {
            return;
        }
        (0, wars_1.atWarWith)(player, game)
            .filter((other) => isOurs(other) && !(0, vassals_1.isVassal)(other, game))
            .forEach((other) => {
            var _a;
            const ours = (0, wars_1.planFor)(player, other, game), hadEnough = ours === null
                ? once((_a = temper.contactRands) === null || _a === void 0 ? void 0 : _a.PeaceTreaty)
                : once(temper.makePeaceRand) &&
                    game.turn.value() - ours.value() >
                        READY_AFTER[ours.aim()] + HAD_ENOUGH_AFTER[ours.aim()];
            if (!hadEnough ||
                !(0, wars_1.willTalk)(player, other, game) ||
                !(0, wars_1.willTalk)(other, player, game)) {
                return;
            }
            const asked = (0, wars_1.peacePrice)(player, other, game), [payer, paid] = asked < 0 ? [player, other] : [other, player], [from, to] = [payer, paid].map((each) => game.playerTreasuries.getByPlayerAndType(each, Yields_1.Gold)), price = Math.min(Math.abs(asked), Math.max(0, Math.floor(from.value())));
            if (price > 0) {
                from.subtract(price);
                to.add(price);
            }
            (0, wars_1.endWar)(player, other, game);
        });
    };
    return [
        new TurnStart_1.default('civ4-diplomacy:player/turn-start/wars', 
        // Once what everybody feels, and has to spend, this turn is known.
        new Priority_1.default(new Priorities_1.Low().value() + 1), new Criterion_1.default((player) => isOurs(player) && game.cities.getByPlayer(player).length > 0), new Effect_1.default((player) => {
            carryOut(player);
            callOff(player);
            if ((0, wars_1.plansOf)(player, game).every((each) => dragsOn(player, each.against())) &&
                // One that can't be ended doesn't keep them from any other, nor one that isn't.
                !(0, wars_1.enemiesOf)(player, game).some((other) => mayEnd(player, other) && !dragsOn(player, other))) {
                choose(player);
            }
        })),
        // Somebody attacked by whoever they meant to attack has a war they didn't choose after all.
        new DeclaredWar_1.default('civ4-diplomacy:declared-war/plan-off', new Effect_1.default((by, against) => {
            const theirs = (0, wars_1.planFor)(against, by, game);
            if (theirs !== null) {
                game.interactions.unregister(theirs);
            }
        })),
        // However peace came about, by a deal it may be, nobody goes on with what they'd planned.
        new Created_1.default('civ4-diplomacy:interaction/created/plans-off', new Criterion_1.default((interaction) => interaction instanceof Declarations_1.Peace), new Effect_1.default((interaction) => {
            const [player, other] = interaction.players();
            [(0, wars_1.planFor)(player, other, game), (0, wars_1.planFor)(other, player, game)].forEach((each) => each && game.interactions.unregister(each));
        })),
        new Defeated_1.default('civ4-diplomacy:player/defeated/plans-off', new Effect_1.default((player) => game.players
            .entries()
            .flatMap((each) => (0, wars_1.plansOf)(each, game))
            .filter((each) => [each.planner(), each.against()].includes(player))
            .forEach((each) => game.interactions.unregister(each)))),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=wars.js.map