"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.askPerson = exports.choicesFor = exports.sit = exports.found = exports.isSitting = void 0;
const Council_1 = require("@civ-clone/base-council/Council");
const chamber_1 = require("./chamber");
const kinds_1 = require("./kinds");
const voting_1 = require("@civ-clone/base-council/voting");
const computerVote_1 = require("./computerVote");
const inForce_1 = require("./inForce");
const religions_1 = require("../../religion/lib/religions");
const Motion_1 = require("@civ-clone/base-council/Motion");
const Player_1 = require("@civ-clone/core-player/Player");
const buildingTable_1 = require("../../buildings/buildingTable");
const CityStrain_1 = require("@civ-clone/base-city-strain/CityStrain");
const defines_1 = require("../../tables/defines");
const isComputer_1 = require("../../diplomacy/lib/isComputer");
const makeContact_1 = require("@civ-clone/base-diplomacy-interaction-contact/makeContact");
const base_attitude_1 = require("@civ-clone/base-attitude");
const voteSources_1 = require("../../tables/voteSources");
/** How many turns after it's put a motion waits for those who haven't said anything. */
const TURNS_TO_ANSWER = 2;
/** When a council that has nowhere to meet is due. */
const NEVER = -1;
const isSitting = (council) => council.due() !== NEVER;
exports.isSitting = isSitting;
/** Puts `motion` to its council, and has those who don't have to be asked say what they make of it. */
const putTo = (motion, chamber, game) => {
    (0, voting_1.put)(motion, game);
    haveComputersVote(motion, chamber, game);
};
const haveComputersVote = (motion, chamber, game) => chamber.members
    .filter((player) => (0, isComputer_1.isComputer)(player, game) && (0, voting_1.choiceOf)(motion, player, game) === null)
    .forEach((player) => vote(player, motion, (0, computerVote_1.computerVote)(player, motion, chamber, game), game));
/** `player` says `choice` to `motion`, and whoever it does any good or harm remembers it. */
const vote = (player, motion, choice, game) => {
    if ((0, voting_1.castVote)(motion, player, choice, game)) {
        noteVote(player, motion, choice, game);
    }
};
const noteVote = (player, motion, choice, game) => {
    const about = motion.player();
    if (choice instanceof Player_1.default) {
        (0, base_attitude_1.remember)(game, choice, player, 'VotedForUs', 1);
    }
    else if ((0, inForce_1.voteCalled)(motion.kind()).assignCity &&
        about !== player &&
        ['yes', 'no'].includes(choice)) {
        (0, base_attitude_1.remember)(game, about, player, choice === 'yes' ? 'VotedAgainstUs' : 'VotedForUs', 1);
    }
};
/** What `player`'s people think of it having had none of what was carried, for a while. */
const defy = (player, { council, religion }, game) => {
    game.cities.getByPlayer(player).forEach((city) => {
        const religions = (0, religions_1.religionsIn)(city, game);
        if (religion === null || religions.includes(religion)) {
            game
                .extension(CityStrain_1.cityStrains)
                .forCity(city)
                .defy(Math.floor(defines_1.defines.DEFY_RESOLUTION_ANGER_DIVISOR /
                (religion === null ? 1 : religions.length)));
        }
    });
    council.castOut(player);
};
const countVotes = (motion, { candidates, members, needed, possible, votesOf }, game) => {
    var _a, _b;
    const entry = (0, inForce_1.voteCalled)(motion.kind()), worth = (voter) => votesOf(voter, entry), votes = members.map((voter) => {
        var _a;
        return ({
            choice: (_a = (0, voting_1.choiceOf)(motion, voter, game)) !== null && _a !== void 0 ? _a : 'abstain',
            voter,
            votes: worth(voter),
        });
    }), totals = (0, voting_1.count)(motion, worth, game), [winner, most] = (_a = [...totals]
        .filter((total) => 
    // Who stood may be out of the game since, or have no vote left.
    total[0] instanceof Player_1.default &&
        candidates.includes(total[0]) &&
        total[1] > 0)
        .sort(([, one], [, other]) => other - one)[0]) !== null && _a !== void 0 ? _a : [null, 0], enough = ((0, kinds_1.isForSomebody)(entry) ? most : (_b = totals.get('yes')) !== null && _b !== void 0 ? _b : 0) >= needed(entry) &&
        // Nothing is carried by nobody.
        votes.some(({ choice }) => choice === 'yes' || choice instanceof Player_1.default), defiedBy = enough
        ? votes
            .filter(({ choice }) => choice === 'never')
            .map(({ voter }) => voter)
        : [];
    return {
        defiedBy,
        needed: needed(entry),
        passed: enough && defiedBy.length === 0,
        possible: possible(entry),
        votes,
        winner,
    };
};
const decide = (motion, chamber, game) => {
    const { council, members } = chamber, entry = (0, inForce_1.voteCalled)(motion.kind()), outcome = countVotes(motion, chamber, game), { defiedBy, passed, votes, winner } = outcome;
    (0, voting_1.close)(motion, game);
    if (entry.secretaryGeneral) {
        council.setHead(passed ? winner : null);
        if (!passed) {
            council.setHeadDue(0);
        }
    }
    else if (passed) {
        votes
            .filter(({ choice }) => choice === 'yes')
            .forEach(({ voter }) => council.forgive(voter));
        (0, kinds_1.carryOut)(entry.victory
            ? new Motion_1.default(council.name(), motion.kind(), motion.turn(), {
                player: winner,
            })
            : motion, chamber, game);
    }
    else {
        defiedBy.forEach((player) => defy(player, chamber, game));
        // What was carried before, and isn't again, is at an end.
        if ((0, inForce_1.isLasting)(entry)) {
            (0, kinds_1.repeal)(motion.kind(), game);
        }
    }
    game.engine.emit('council:decided', motion, outcome, members);
};
/** Whether everybody has said what they make of `motion`, or had long enough to. */
const isReady = (motion, { members }, game) => game.turn.value() - motion.turn() >= TURNS_TO_ANSWER ||
    members.every((player) => (0, voting_1.choiceOf)(motion, player, game) !== null);
/** When something else may next be put to `council`. */
const putOff = (council, game) => {
    const { voteInterval } = voteSources_1.voteSources.find(({ key }) => key === council.name());
    // It waits that many turns, and sits on the next.
    council.setDue(game.turn.value() + voteInterval + 1);
};
/** Everybody who sits in a council has met everybody else there, those who've only just come with them. */
const introduce = ({ members }, game) => members.forEach((player, index) => members
    .slice(index + 1)
    .forEach((other) => (0, makeContact_1.makeContact)(game.interactions, player, other, game.rules, game.turn)));
/** Something else is to be voted on: who heads the council, every so often, and otherwise whatever they choose. */
const open = (chamber, game) => {
    const { council } = chamber, head = council.head();
    putOff(council, game);
    introduce(chamber, game);
    if (council.headDue() === 0) {
        council.setHeadDue(defines_1.defines.DIPLO_VOTE_SECRETARY_GENERAL_INTERVAL);
        putTo(new Motion_1.default(council.name(), (0, kinds_1.electionOf)(council.name()).key, game.turn.value()), chamber, game);
        return;
    }
    council.setHeadDue(council.headDue() - 1);
    if (head === null) {
        return;
    }
    const motions = (0, kinds_1.motionsFor)(chamber, game);
    if (motions.length === 0) {
        council.setDue(game.turn.value());
        return;
    }
    if (!(0, isComputer_1.isComputer)(head, game)) {
        (0, voting_1.put)(new Motion_1.default(council.name(), kinds_1.PROPOSE, game.turn.value(), { player: head }), game);
        return;
    }
    // Not again what already holds: only a person thinks of having it voted down.
    const wanted = motions.filter((motion) => !holds(motion, game) && (0, computerVote_1.wouldPropose)(head, motion, chamber, game));
    if (wanted.length > 0) {
        putTo(wanted[Math.floor(game.rng() * wanted.length)], chamber, game);
    }
};
const holds = (motion, game) => (0, inForce_1.isLasting)((0, inForce_1.voteCalled)(motion.kind())) &&
    game.extension(Motion_1.resolutions).some((held) => held.kind() === motion.kind());
/**
 * The council called `name` is founded, if it hasn't been, as the building it meets in is built in `seat`: for good on its
 *  builder's religion, where it's the Apostolic Palace. With none to found that on, it waits for its owner to have one.
 */
const found = (name, seat, game) => {
    var _a, _b;
    const all = game.extension(Council_1.councils), needsReligion = buildingTable_1.buildingTable.some(({ entry }) => entry.diploVoteType === name && entry.stateReligion), basis = needsReligion
        ? (_b = (_a = (0, religions_1.stateReligionOf)(seat.player(), game)) === null || _a === void 0 ? void 0 : _a.entry.key) !== null && _b !== void 0 ? _b : null
        : null;
    if ((needsReligion && basis === null) ||
        all.some((council) => council.name() === name)) {
        return null;
    }
    const council = new Council_1.default(name, game.turn.value(), basis);
    all.register(council);
    game.engine.emit('council:founded', council, seat);
    return council;
};
exports.found = found;
/** The councils there are: one for each building that has one, for good once it has stood. */
const convene = (game) => voteSources_1.voteSources
    .map(({ key }) => {
    var _a;
    const all = game.extension(Council_1.councils), seat = (0, chamber_1.seatOf)(key, game);
    const council = (_a = all.entries().find((council) => council.name() === key)) !== null && _a !== void 0 ? _a : null;
    if (seat === null) {
        if (council !== null && (0, exports.isSitting)(council)) {
            council.setDue(NEVER);
            (0, voting_1.motionsBefore)(key, game).forEach((motion) => (0, voting_1.close)(motion, game));
        }
        return null;
    }
    if (council === null) {
        return (0, exports.found)(key, seat, game);
    }
    if (!(0, exports.isSitting)(council)) {
        council.setDue(game.turn.value());
    }
    return council;
})
    .filter((council) => council !== null);
/** The turn's business in every council: what has been voted on is counted, and something else is put to it when it's time. */
const sit = (game) => convene(game).forEach((council) => {
    const now = () => (0, chamber_1.chamberOf)(council, game), head = council.head();
    if (head !== null && !now().members.includes(head)) {
        council.setHead(null);
        council.setHeadDue(0);
    }
    (0, voting_1.motionsBefore)(council.name(), game).forEach((motion) => {
        if (motion.kind() === kinds_1.PROPOSE) {
            // They had their chance, or it's somebody else's now.
            if (motion.player() !== council.head() ||
                game.turn.value() - motion.turn() >= TURNS_TO_ANSWER) {
                (0, voting_1.close)(motion, game);
            }
            return;
        }
        const chamber = now();
        introduce(chamber, game);
        if (!(0, kinds_1.canBeDone)(motion, chamber, game)) {
            (0, voting_1.close)(motion, game);
            game.engine.emit('council:cancelled', motion, chamber.members);
            return;
        }
        // For somebody who has left a person's place since.
        haveComputersVote(motion, chamber, game);
        if (isReady(motion, chamber, game)) {
            decide(motion, chamber, game);
        }
    });
    if ((0, voting_1.motionsBefore)(council.name(), game).length === 0 &&
        game.turn.value() >= council.due()) {
        open(now(), game);
    }
});
exports.sit = sit;
/** What `player` may say to `motion`. */
const choicesFor = (player, motion, chamber, game) => (0, kinds_1.isForSomebody)((0, inForce_1.voteCalled)(motion.kind()))
    ? [...chamber.candidates, 'abstain']
    : [
        'yes',
        'no',
        ...((0, kinds_1.mayDefy)(player, motion, chamber, game) ? ['never'] : []),
        'abstain',
    ];
exports.choicesFor = choicesFor;
/** What's said of `motion` to those who are asked about it. */
const toldOf = (motion, player, chamber) => {
    const entry = (0, inForce_1.voteCalled)(motion.kind());
    return {
        council: motion.council(),
        needed: chamber.needed(entry),
        possible: chamber.possible(entry),
        votes: chamber.votesOf(player, entry),
    };
};
const askToVote = async (player, motion, council, game) => {
    const chamber = (0, chamber_1.chamberOf)(council, game);
    if (!chamber.members.includes(player)) {
        return;
    }
    introduce(chamber, game);
    if (
    // Somebody new there may never have met whom it's about, outside it: it's called off, then, when they next sit.
    (0, kinds_1.canBeDone)(motion, chamber, game) &&
        (await (0, voting_1.askForVote)(motion, player, (0, exports.choicesFor)(player, motion, chamber, game), toldOf(motion, player, chamber), game))) {
        noteVote(player, motion, (0, voting_1.choiceOf)(motion, player, game), game);
    }
};
/** Asks `player`, who heads `council`, what to put to it. */
const askToPropose = async (player, asked, council, game) => {
    introduce((0, chamber_1.chamberOf)(council, game), game);
    const motion = await (0, voting_1.ask)(asked, player, 'council.propose', [...(0, kinds_1.motionsFor)((0, chamber_1.chamberOf)(council, game), game), null], { council: council.name(), inForce: heldIn(council, game) }, game);
    if (motion === undefined || !(0, voting_1.isOpen)(asked, game)) {
        return;
    }
    (0, voting_1.close)(asked, game);
    // Things may have changed while they thought about it.
    const chamber = (0, chamber_1.chamberOf)(council, game);
    introduce(chamber, game);
    if (motion === null ||
        council.head() !== player ||
        !(0, kinds_1.mayBePut)(motion, chamber, game)) {
        return;
    }
    const put = new Motion_1.default(council.name(), motion.kind(), game.turn.value(), {
        city: motion.city(),
        other: motion.other(),
        player: motion.player(),
    });
    putTo(put, chamber, game);
    if ((0, kinds_1.isForSomebody)((0, inForce_1.voteCalled)(put.kind()))) {
        await askToVote(player, put, council, game);
    }
    else {
        vote(player, put, 'yes', game);
    }
};
/** The kinds of motion `council` has carried that still hold. */
const heldIn = (council, game) => game
    .extension(Motion_1.resolutions)
    .filter((motion) => motion.council() === council.name())
    .map((motion) => motion.kind());
/** What each person's page has been asked and hasn't answered: none of these fails. */
const unanswered = new WeakMap();
/**
 * Asks `player`, a person, for whatever their councils are waiting for, unless they're being asked already. Settles once
 *  they've answered it all, whoever had them asked.
 */
const askPerson = async (player, game) => {
    const [client] = game.clients.getBy('player', player);
    if (client === undefined) {
        return;
    }
    const before = unanswered.get(client), 
    // One council's doesn't wait for another's, nor fail with it.
    questions = game
        .extension(Council_1.councils)
        .filter(exports.isSitting)
        .flatMap((council) => (0, voting_1.motionsBefore)(council.name(), game).map((motion) => (motion.kind() !== kinds_1.PROPOSE
        ? askToVote(player, motion, council, game)
        : motion.player() === player
            ? askToPropose(player, motion, council, game)
            : Promise.resolve()).catch(console.error))), answered = Promise.all([before, ...questions]).then(() => {
        if (unanswered.get(client) === answered) {
            unanswered.delete(client);
        }
    });
    unanswered.set(client, answered);
    await answered;
};
exports.askPerson = askPerson;
exports.default = exports.sit;
//# sourceMappingURL=sessions.js.map