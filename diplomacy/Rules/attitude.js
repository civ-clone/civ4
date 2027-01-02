"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const base_attitude_1 = require("@civ-clone/base-attitude");
const attitude_1 = require("../lib/attitude");
const BattleFought_1 = require("@civ-clone/base-unit-action-attack/Rules/BattleFought");
const Captured_1 = require("@civ-clone/core-city/Rules/Captured");
const Created_1 = require("@civ-clone/core-diplomacy/Rules/Interaction/Created");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const DeclaredWar_1 = require("@civ-clone/base-diplomacy/Rules/DeclaredWar");
const Defeated_1 = require("@civ-clone/core-player/Rules/Defeated");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Declarations_1 = require("@civ-clone/library-diplomacy/Declarations");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const Struck_1 = require("../../nuclear/Rules/Struck");
const enemies_1 = require("../lib/enemies");
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const defines_1 = require("../../tables/defines");
const wars_1 = require("../lib/wars");
const FoundedReligion_1 = require("@civ-clone/core-religion/FoundedReligion");
const hasMet_1 = require("../lib/hasMet");
const borders_1 = require("../lib/borders");
const territory_1 = require("../../unit/lib/territory");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const Revolt_1 = require("@civ-clone/base-territory/Revolt");
const religions_1 = require("../../religion/lib/religions");
const leaders_1 = require("../lib/leaders");
/** What a battle won counts for in a war, and a city taken. */
const WON_ATTACKING = defines_1.defines.WAR_SUCCESS_ATTACKING, WON_DEFENDING = defines_1.defines.WAR_SUCCESS_DEFENDING, CITY_TAKEN = defines_1.defines.WAR_SUCCESS_CITY_CAPTURING, STRUCK = defines_1.defines.WAR_SUCCESS_NUKE;
// What leaders come to hold for and against each other (`lib/attitude`): by the turn, and as things are done.
const getRules = (game) => {
    const others = (...except) => (0, civilizations_1.civilizations)(game.players.entries(), game.rules).filter((player) => !except.includes(player)), 
    // One turn more of something, or for what wears off as it came, one fewer without it.
    count = (holder, toward, cause, is, wearsOff = false) => {
        if (is) {
            (0, base_attitude_1.remember)(game, holder, toward, cause, 1);
        }
        else if (wearsOff) {
            (0, base_attitude_1.remember)(game, holder, toward, cause, -1, { least: 0 });
        }
    }, startAgain = (player, other) => [
        [player, other],
        [other, player],
    ].forEach(([holder, toward]) => [attitude_1.TURNS.war, attitude_1.TURNS.peace].forEach((cause) => (0, base_attitude_1.setRemembered)(game, holder, toward, cause, 0))), gain = (winner, loser, by) => {
        if (!(0, isBarbarian_1.default)(winner) && !(0, isBarbarian_1.default)(loser)) {
            (0, base_attitude_1.remember)(game, winner, loser, attitude_1.WAR_SUCCESS, by);
        }
    };
    return [
        new TurnStart_1.default('civ4-diplomacy:player/turn-start/attitude', new Priority_1.default(new Priorities_1.Low().value() - 1), new Criterion_1.default((player) => !(0, isBarbarian_1.default)(player)), new Effect_1.default((player) => {
            var _a;
            const decays = (_a = (0, leaders_1.temperOf)(player).memoryDecays) !== null && _a !== void 0 ? _a : {}, ours = (0, religions_1.stateReligionOf)(player, game);
            (0, base_attitude_1.fade)(game, player, (entry) => decays[entry.cause()] > 0 && game.rng() * decays[entry.cause()] < 1
                ? Math.max(0, entry.value() - 1)
                : entry.value());
            others(player)
                .filter((other) => (0, hasMet_1.hasMet)(player, other, game))
                .forEach((other) => {
                const theirs = (0, religions_1.stateReligionOf)(other, game), atWar = (0, enemies_1.areEnemies)(player, other, game);
                count(player, other, attitude_1.TURNS.war, atWar);
                count(player, other, attitude_1.TURNS.peace, !atWar);
                count(player, other, attitude_1.TURNS.openBorders, (0, borders_1.haveOpenBorders)(player, other, game));
                count(player, other, attitude_1.TURNS.sharedWar, (0, attitude_1.shareWar)(player, other, game));
                count(player, other, attitude_1.TURNS.sameReligion, ours !== null && ours === theirs, true);
                count(player, other, attitude_1.TURNS.otherReligion, ours !== null && theirs !== null && ours !== theirs, true);
                count(player, other, attitude_1.TURNS.favouriteCivic, (0, attitude_1.shareFavouriteCivic)(player, other, game), true);
            });
        })),
        // How long they've been at peace, or war, begins again as either does, and so does who has the better of it as a war does.
        new Created_1.default('civ4-diplomacy:interaction/created/count-again', new Criterion_1.default((interaction) => interaction instanceof Declarations_1.Peace || interaction instanceof Declarations_1.War), new Effect_1.default((interaction) => {
            const [player, other] = interaction.players();
            startAgain(player, other);
            if (interaction instanceof Declarations_1.War) {
                (0, base_attitude_1.setRemembered)(game, player, other, attitude_1.WAR_SUCCESS, 0);
                (0, base_attitude_1.setRemembered)(game, other, player, attitude_1.WAR_SUCCESS, 0);
            }
        })),
        // Whoever it's declared on won't forget it, nor will their friends, if they aren't fighting them too.
        new DeclaredWar_1.default('civ4-diplomacy:declared-war/remembered', 
        // Nobody's blamed for what they were made to do.
        new Criterion_1.default((by, against, forced) => !forced), new Effect_1.default((by, against) => {
            if ((0, isBarbarian_1.default)(by) || (0, isBarbarian_1.default)(against)) {
                return;
            }
            (0, base_attitude_1.remember)(game, against, by, 'DeclaredWar', 1);
            others(by, against)
                .filter((friend) => (0, hasMet_1.hasMet)(friend, by, game) &&
                (0, hasMet_1.hasMet)(friend, against, game) &&
                !(0, enemies_1.areEnemies)(friend, against, game) &&
                (0, attitude_1.feelsAtLeast)(friend, against, 'Pleased', game))
                .forEach((friend) => (0, base_attitude_1.remember)(game, friend, by, 'DeclaredWarOnFriend', 1));
        })),
        new BattleFought_1.default('civ4-diplomacy:unit/battle-fought/war-success', new Criterion_1.default((winner, loser) => !(0, territory_1.hidesNationality)(winner) && !(0, territory_1.hidesNationality)(loser)), new Effect_1.default((winner, loser, action) => {
            const attacked = action.unit() === winner;
            // War's declared by the first blow, whoever it goes well for, and that counts in it.
            (0, wars_1.breakPeace)((attacked ? winner : loser).player(), (attacked ? loser : winner).player(), game);
            gain(winner.player(), loser.player(), attacked ? WON_ATTACKING : WON_DEFENDING);
        })),
        // Nobody it was used on forgets a nuclear weapon, nor does anybody who wished any of them no ill.
        new Struck_1.default('civ4-diplomacy:unit/struck/remembered', new Effect_1.default((unit, tile, struck) => {
            const by = unit.player(), victims = struck.filter((victim) => !(0, isBarbarian_1.default)(victim));
            if ((0, isBarbarian_1.default)(by)) {
                return;
            }
            victims.forEach((victim) => {
                gain(by, victim, STRUCK);
                (0, base_attitude_1.remember)(game, victim, by, 'NukedUs', 1);
            });
            others(by, ...victims)
                .filter((friend) => victims.some((victim) => (0, hasMet_1.hasMet)(friend, victim, game) &&
                (0, attitude_1.feelsAtLeast)(friend, victim, 'Cautious', game)))
                .forEach((friend) => (0, base_attitude_1.remember)(game, friend, by, 'NukedFriend', 1));
        })),
        new Captured_1.default('civ4-diplomacy:city/captured/war-success', new Criterion_1.default((city, captor, loser, cause) => !(0, Revolt_1.isRevolt)(cause)), new Effect_1.default((city, captor, loser) => {
            (0, wars_1.breakPeace)(captor, loser, game);
            // Somebody who's lost their last is out of it by now, and nothing's remembered of them.
            if (game.players.includes(loser)) {
                gain(captor, loser, CITY_TAKEN);
            }
        })),
        // Whether anything is left of it isn't known until it's been taken, so that's asked last and not as the rule is chosen.
        new Captured_1.default('civ4-diplomacy:city/captured/razed', new Priority_1.default(new Priorities_1.Low().value() + 1), new Criterion_1.default((city, captor, loser) => !(0, isBarbarian_1.default)(captor) && !(0, isBarbarian_1.default)(loser)), new Effect_1.default((city, captor, loser) => {
            if (!city.destroyed()) {
                return;
            }
            (0, base_attitude_1.remember)(game, loser, captor, 'RazedCity', 1);
            game
                .extension(FoundedReligion_1.foundedReligions)
                .entries()
                .filter((founded) => founded.holyCity() === city)
                .forEach((founded) => others(captor)
                .filter((player) => { var _a; return ((_a = (0, religions_1.stateReligionOf)(player, game)) === null || _a === void 0 ? void 0 : _a.religion) === founded.religion(); })
                .forEach((player) => (0, base_attitude_1.remember)(game, player, captor, 'RazedHolyCity', 1)));
        })),
        new Defeated_1.default('civ4-diplomacy:player/defeated/forgotten', new Effect_1.default((player) => (0, base_attitude_1.forgetPlayer)(game, player))),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=attitude.js.map