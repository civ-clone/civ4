"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.takeAnswers = exports.approach = void 0;
const Approach_1 = require("../Approach");
const offers_1 = require("@civ-clone/base-diplomacy/lib/offers");
const wars_1 = require("../../diplomacy/lib/wars");
const base_attitude_1 = require("@civ-clone/base-attitude");
const Approaching_1 = require("../Rules/Approaching");
const GoldTerm_1 = require("@civ-clone/base-deal-term-gold/GoldTerm");
const enemies_1 = require("../../diplomacy/lib/enemies");
const dependencies_1 = require("../../diplomacy/lib/dependencies");
const power_1 = require("../../power/lib/power");
const land_1 = require("../../diplomacy/lib/land");
const leaders_1 = require("../../diplomacy/lib/leaders");
/** What a leader remembers of somebody it came to, by what it came for: if they gave it what it asked, and if they didn't. */
const REMEMBERED = {
    AskForHelp: ['GiveHelp', 'RefusedHelp'],
    CivicPressure: ['AcceptedCivic', 'DeniedCivic'],
    DemandTribute: ['AcceptDemand', 'RejectedDemand'],
    JoinWar: ['AcceptedJoinWar', 'DeniedJoinWar'],
    ReligionPressure: ['AcceptedReligion', 'DeniedReligion'],
    StopTrading: ['AcceptedStopTrading', 'DeniedStopTrading'],
};
/** What the turn a leader may next come about something from is remembered by. */
const notBefore = (why) => `not-before:${why}`;
/**
 * `leader` comes to `person` with something, if it has anything to come with that its own numbers have it think of just now.
 *  Answers what it put to them, which waits on them as any offer does.
 */
const approach = (leader, person, game) => {
    var _a, _b;
    const dependencies = (0, dependencies_1.dependenciesOf)(game), { contactDelays = {}, contactRands = {} } = (0, leaders_1.temperOf)(leader), now = game.turn.value();
    if ((0, offers_1.standingOffer)(dependencies, leader, person) !== null) {
        return null;
    }
    const fighting = (0, enemies_1.areEnemies)(leader, person, game);
    for (const { atWar = false, deal, often, why } of game.rules.process(Approaching_1.default, leader, person)) {
        const once = (_a = contactRands[often !== null && often !== void 0 ? often : why]) !== null && _a !== void 0 ? _a : 0;
        if (atWar !== fighting ||
            once <= 0 ||
            (0, base_attitude_1.remembered)(game, leader, person, notBefore(why)) > now ||
            game.rng() * once >= 1) {
            continue;
        }
        const put = deal();
        if (put === null) {
            continue;
        }
        const made = (0, offers_1.makeOffer)(dependencies, put, (of, rules, turn) => new Approach_1.default(of, why, rules, turn));
        if (!(made instanceof offers_1.OfferRefused)) {
            (0, base_attitude_1.setRemembered)(game, leader, person, notBefore(why), now + ((_b = contactDelays[often !== null && often !== void 0 ? often : why]) !== null && _b !== void 0 ? _b : 0));
            return made;
        }
    }
    return null;
};
exports.approach = approach;
// Somebody who won't be told may find it comes to a war, at once or before long.
const rebuked = (leader, person, game) => {
    const { demandRebukedSneakProb = 0, demandRebukedWarProb = 0 } = (0, leaders_1.temperOf)(leader);
    if (!(0, wars_1.mayDeclareWar)(leader, person, game) ||
        (0, power_1.powerOf)(leader, game) <= (0, power_1.powerOf)(person, game)) {
        return false;
    }
    // It may have had one in mind already.
    const getReady = () => {
        if ((0, wars_1.planFor)(leader, person, game) === null) {
            (0, wars_1.plan)(leader, person, 'limited', game);
        }
    };
    if ((0, land_1.shareLand)(leader, person, game) &&
        game.rng() * 100 < demandRebukedWarProb) {
        getReady();
        return (0, wars_1.goToWar)(leader, person, game);
    }
    if (game.rng() * 100 < demandRebukedSneakProb) {
        getReady();
    }
    return false;
};
/** `leader` hears what became of whatever it came to people with, and takes it as it will. */
const takeAnswers = (leader, game) => (0, offers_1.takeNews)((0, dependencies_1.dependenciesOf)(game), leader)
    .filter((offer) => offer instanceof Approach_1.default)
    .forEach((offer) => {
    var _a;
    const person = offer.to(), why = offer.why(), [accepted, refused] = (_a = REMEMBERED[why]) !== null && _a !== void 0 ? _a : [], 
    // No answer is one too. That it couldn't be done any more is nobody's doing, but for gold they no longer have.
    isRefused = offer.outcome() === 'declined' ||
        offer.lapse() === 'unanswered' ||
        (offer.lapse() === 'invalid' &&
            why === 'DemandTribute' &&
            offer
                .deal()
                .terms()
                .some((term) => term instanceof GoldTerm_1.default) &&
            !(0, enemies_1.areEnemies)(leader, person, game));
    if (offer.outcome() === 'accepted') {
        if (accepted !== undefined) {
            (0, base_attitude_1.remember)(game, leader, person, accepted, 1);
        }
        return;
    }
    if (!isRefused || refused === undefined) {
        return;
    }
    // A war is answer enough.
    if (why !== 'DemandTribute' || !rebuked(leader, person, game)) {
        (0, base_attitude_1.remember)(game, leader, person, refused, 1);
    }
});
exports.takeAnswers = takeAnswers;
//# sourceMappingURL=approach.js.map