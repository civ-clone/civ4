"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const VassalTerm_1 = require("../terms/VassalTerm");
const become_1 = require("../../vassals/lib/become");
const willing_1 = require("../../vassals/lib/willing");
const Approaching_1 = require("./Approaching");
const trading_1 = require("../../diplomacy/lib/trading");
const power_1 = require("../../power/lib/power");
const wars_1 = require("../../diplomacy/lib/wars");
const attitude_1 = require("../../diplomacy/lib/attitude");
const borders_1 = require("../../diplomacy/lib/borders");
const AdoptCivicTerm_1 = require("../terms/AdoptCivicTerm");
const AdvanceTerm_1 = require("@civ-clone/base-deal-term-advance/AdvanceTerm");
const ConvertTerm_1 = require("../terms/ConvertTerm");
const Deal_1 = require("@civ-clone/core-deal/Deal");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yields_1 = require("../../city/Yields");
const GoldTerm_1 = require("@civ-clone/base-deal-term-gold/GoldTerm");
const JoinWarTerm_1 = require("../terms/JoinWarTerm");
const RightOfPassageTerm_1 = require("@civ-clone/base-deal-term-right-of-passage/RightOfPassageTerm");
const StopTradingTerm_1 = require("../terms/StopTradingTerm");
const Agreement_1 = require("@civ-clone/core-agreement/Agreement");
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const revolution_1 = require("../../civics/lib/revolution");
const defines_1 = require("../../tables/defines");
const religions_1 = require("../../religion/lib/religions");
const civics_1 = require("../../civics/lib/civics");
const score_1 = require("../../score/lib/score");
const convert_1 = require("../../religion/lib/convert");
const base_attitude_1 = require("@civ-clone/base-attitude");
const leaders_1 = require("../../diplomacy/lib/leaders");
const openBorders_1 = require("../../diplomacy/Rules/Player/openBorders");
/** What nobody's asked for, of the gold they have, and the least a demand is worth making for. */
const LEFT_TO_THEM = 50;
/** From which turn on a player's thought to have any gold put by that they could do without. */
const PUTS_BY_FROM = 40;
/** What leaders come to people with, in the order they think of it. */
const getRules = (game) => {
    const errand = (name, why, terms, when = {}) => new Approaching_1.Approaching(`civ4-approaches:approaching/${name}`, new Effect_1.default((leader, person) => ({
        why,
        ...when,
        deal: () => {
            const put = terms(leader, person);
            return put.length === 0 ? null : new Deal_1.default(leader, person, ...put);
        },
    }))), 
    // One of them, as luck has it.
    any = (of) => of.length === 0 ? [] : [of[Math.floor(game.rng() * of.length)]], eitherKnows = (leader, person, what) => [leader, person].some((player) => (0, trading_1.knowsTrading)(player, what, game)), isAbove = (leader, person, level) => attitude_1.attitudeLevels.indexOf((0, attitude_1.attitudeLevel)(leader, person, game)) >
        attitude_1.attitudeLevels.indexOf((level !== null && level !== void 0 ? level : 'Friendly')), 
    // Whether it's in a way to make demands of them.
    mayDemand = (leader, person) => 
    // Refused, it may come to war, and there has to be a way for that to end.
    (0, trading_1.mayAskForPeace)(leader, person, game) &&
        (0, wars_1.mayDeclareWar)(leader, person, game) &&
        (0, wars_1.planFor)(leader, person, game) === null &&
        (0, power_1.powerOf)(person, game) < (0, power_1.powerOf)(leader, game) &&
        !isAbove(leader, person, (0, leaders_1.temperOf)(leader).demandTributeAttitudeThreshold), 
    // What somebody like them would do well to have put by, and so most likely has.
    goldPutBy = (player) => game.turn.value() < PUTS_BY_FROM
        ? 0
        : Math.floor((3 * game.cities.getByPlayer(player).length +
            Math.floor((0, score_1.peopleOf)(player, game) / 3) +
            Math.floor(game.turn.value() / 2)) *
            ((0, wars_1.atWarWith)(player, game).length > 0 ? 1.5 : 1));
    return [
        errand('surrender', 'Surrender', (leader, person) => (0, willing_1.wouldSurrender)(leader, person, game)
            ? [new VassalTerm_1.default(leader, person, true)]
            : [], { atWar: true, often: 'PeaceTreaty' }),
        errand('religion', 'ReligionPressure', (leader, person) => {
            const known = (0, religions_1.stateReligionOf)(leader, game), religion = known && (0, religions_1.foundedAs)(known, game);
            return religion && (0, convert_1.religionsToAdopt)(person, game).includes(religion)
                ? [new ConvertTerm_1.default(person, leader, religion)]
                : [];
        }),
        errand('civic', 'CivicPressure', (leader, person) => {
            const favourite = (0, leaders_1.temperOf)(leader).favoriteCivic;
            return favourite !== undefined &&
                (0, civics_1.hasCivic)(leader, ({ key }) => key === favourite, game) &&
                (0, revolution_1.civicsToAdopt)(person, game).some(({ key }) => key === favourite)
                ? [new AdoptCivicTerm_1.default(person, leader, favourite)]
                : [];
        }),
        errand('join-war', 'JoinWar', (leader, person) => 
        // Nobody asks it of those who've turned on them.
        ['DeclaredWar', 'HiredWarAlly'].some((cause) => (0, base_attitude_1.remembered)(game, leader, person, cause) > 0)
            ? []
            : any((0, wars_1.atWarWith)(leader, game).filter((enemy) => 
            // Nor for one they'd have no way to end.
            (0, trading_1.mayAskForPeace)(enemy, person, game) &&
                (0, wars_1.mayDeclareWar)(person, enemy, game))).map((enemy) => new JoinWarTerm_1.default(person, leader, enemy))),
        errand('stop-trading', 'StopTrading', (leader, person) => {
            const enemy = (0, attitude_1.worstEnemyOf)(leader, game);
            return enemy !== null &&
                enemy !== person &&
                game.extension(Agreement_1.agreements).getByPlayers(person, enemy).length > 0
                ? [new StopTradingTerm_1.default(person, leader, enemy)]
                : [];
        }),
        errand('give-help', 'GiveHelp', (leader, person) => eitherKnows(leader, person, 'techTrading') &&
            (0, power_1.assetsOf)(person, game) < (0, power_1.assetsOf)(leader, game) / 2 &&
            isAbove(leader, person, (0, leaders_1.temperOf)(leader).noGiveHelpAttitudeThreshold)
            ? any((0, trading_1.advancesFor)(leader, person, game).filter((advance) => !(0, trading_1.keepsAdvance)(leader, person, advance, game))).map((advance) => new AdvanceTerm_1.default(leader, person, advance))
            : []),
        errand('ask-for-help', 'AskForHelp', (leader, person) => eitherKnows(leader, person, 'techTrading') &&
            (0, power_1.assetsOf)(person, game) > (0, power_1.assetsOf)(leader, game) / 2
            ? any((0, trading_1.advancesFor)(person, leader, game)).map((advance) => new AdvanceTerm_1.default(person, leader, advance))
            : []),
        errand('demand-gold', 'DemandTribute', (leader, person) => {
            var _a;
            if (!eitherKnows(leader, person, 'goldTrading') ||
                !mayDemand(leader, person)) {
                return [];
            }
            const [treasury] = game.playerTreasuries
                .getByPlayer(person)
                .filter((treasury) => treasury.yield() === Yields_1.Gold), gold = Math.min(Math.floor((_a = treasury === null || treasury === void 0 ? void 0 : treasury.value()) !== null && _a !== void 0 ? _a : 0) - LEFT_TO_THEM, goldPutBy(person)), asked = gold - (gold % defines_1.defines.DIPLOMACY_VALUE_REMAINDER);
            return asked > LEFT_TO_THEM ? [new GoldTerm_1.default(person, leader, asked)] : [];
        }),
        errand('demand-advance', 'DemandTribute', (leader, person) => eitherKnows(leader, person, 'techTrading') && mayDemand(leader, person)
            ? any((0, trading_1.advancesFor)(person, leader, game).filter((advance) => 
            // Not what nobody but them has, which it would look too bold to ask for.
            (0, civilizations_1.civilizations)(game.players.entries(), game.rules).some((other) => other !== person &&
                game.playerResearch.getByPlayer(other).completed(advance)))).map((advance) => new AdvanceTerm_1.default(person, leader, advance))
            : []),
        errand('open-borders', 'OpenBorders', (leader, person) => [leader, person].some((player) => (0, borders_1.knowsOpenBorders)(player, game)) &&
            !(0, borders_1.haveOpenBorders)(leader, person, game) &&
            (0, openBorders_1.wouldOpenBorders)(leader, person, game)
            ? [
                new RightOfPassageTerm_1.default(leader, person),
                new RightOfPassageTerm_1.default(person, leader),
            ]
            : []),
        errand('vassalage', 'Vassalage', (leader, person) => (0, become_1.mayServe)(leader, person, game) && (0, willing_1.wouldServe)(leader, person, game)
            ? [new VassalTerm_1.default(leader, person, false)]
            : [], { often: 'PermanentAlliance' }),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=errands.js.map