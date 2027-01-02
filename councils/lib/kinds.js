"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.repeal = exports.carryOut = exports.mayDefy = exports.motionsFor = exports.mayBePut = exports.canBeDone = exports.isForSomebody = exports.electionOf = exports.PROPOSE = void 0;
const vassals_1 = require("../../vassals/lib/vassals");
const wars_1 = require("../../diplomacy/lib/wars");
const borders_1 = require("../../diplomacy/lib/borders");
const inForce_1 = require("./inForce");
const stopTrading_1 = require("../../diplomacy/lib/stopTrading");
const Motion_1 = require("@civ-clone/base-council/Motion");
const votes_1 = require("../../tables/votes");
const enemies_1 = require("../../diplomacy/lib/enemies");
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const hasMet_1 = require("../../diplomacy/lib/hasMet");
const CultureOnTile_1 = require("../../culture/CultureOnTile");
const openBorders_1 = require("../../diplomacy/Rules/Player/openBorders");
/** Not a motion, but whoever heads a council being asked for one. */
exports.PROPOSE = 'Propose';
/** What's voted on in `council`, by the tables, that there is anything to come of yet. */
const votesIn = (council) => votes_1.votes.filter(({ defensivePact, diploVotes }) => diploVotes[council] !== undefined && !defensivePact);
/** What chooses who heads `council`. */
const electionOf = (council) => votesIn(council).find(({ secretaryGeneral }) => secretaryGeneral);
exports.electionOf = electionOf;
/** Whether `vote` is for somebody, rather than for or against something. */
const isForSomebody = ({ secretaryGeneral, victory, }) => secretaryGeneral === true || victory === true;
exports.isForSomebody = isForSomebody;
const atWar = (player, other, game) => player !== other &&
    (0, hasMet_1.hasMet)(player, other, game) &&
    (0, enemies_1.areEnemies)(player, other, game);
/** Whether everybody who'd have a vote on `motion` could do what it asks of them. */
const canBeDone = (motion, { members, needed, votesOf }, game) => {
    const vote = (0, inForce_1.voteCalled)(motion.kind()), about = motion.player(), city = motion.city(), everybody = (0, civilizations_1.civilizations)(game.players.entries(), game.rules), others = members.filter((player) => player !== about);
    if ([about, motion.other()].some((player) => player !== null && !everybody.includes(player)) ||
        (about !== null && !others.every((player) => (0, hasMet_1.hasMet)(player, about, game)))) {
        return false;
    }
    if (vote.victory) {
        // Nobody wins by their own votes alone, nor where somebody has none.
        return (everybody.every((player) => members.includes(player)) &&
            members.every((player) => votesOf(player, vote) < needed(vote)));
    }
    if (vote.openBorders) {
        return members.every((player) => members.every((other) => other === player ||
            (!(0, enemies_1.areEnemies)(player, other, game) &&
                [player, other].some((each) => (0, borders_1.knowsOpenBorders)(each, game)))));
    }
    if (vote.forceWar) {
        return others.every((player) => (0, enemies_1.areEnemies)(player, about, game) ||
            (0, vassals_1.isVassal)(player, game) ||
            (0, wars_1.mayDeclareWar)(player, about, game));
    }
    return (!vote.assignCity ||
        (city !== null && !city.destroyed() && city.player() === about));
};
exports.canBeDone = canBeDone;
/** Whether `motion` may be put to the council that `chamber` is of. */
const mayBePut = (motion, chamber, game) => {
    const { full, members } = chamber, vote = (0, inForce_1.voteCalled)(motion.kind()), about = motion.player(), other = motion.other(), isRight = () => {
        if (vote.openBorders) {
            return full.some((player) => full.some((each) => each !== player && !(0, borders_1.haveOpenBorders)(player, each, game)));
        }
        if (vote.forcePeace) {
            return (full.includes(about) &&
                !(0, vassals_1.isVassal)(about, game) &&
                members.some((player) => atWar(player, about, game) && !(0, vassals_1.isVassal)(player, game)));
        }
        // Only against somebody with no say in it, or who has lost it.
        if (vote.forceNoTrade) {
            return (!full.includes(about) &&
                full.some((player) => (0, stopTrading_1.sharedBy)(player, about, game).length > 0));
        }
        if (vote.forceWar) {
            return (!full.includes(about) &&
                full.some((player) => !atWar(player, about, game)) &&
                // Somebody who has nothing to do with it is left alone, unless they're fighting those who do.
                (members.includes(about) ||
                    full.some((player) => atWar(player, about, game))));
        }
        return (!vote.assignCity ||
            (!full.includes(about) &&
                members.includes(about) &&
                full.includes(other) &&
                !(0, enemies_1.areEnemies)(about, other, game)));
    };
    return (members.length >= vote.minVoters &&
        isRight() &&
        (0, exports.canBeDone)(motion, chamber, game));
};
exports.mayBePut = mayBePut;
/** Whose culture is most felt on `tile`, however far off their cities are. */
const mostFeltAt = (tile, game) => game
    .extension(CultureOnTile_1.cultureOnTiles)
    .getByTile(tile)
    .reduce((most, entry) => entry.value() > most[1] ? [entry.player(), entry.value()] : most, [null, 0])[0];
/** Everything that whoever heads the council could put to it now. */
const motionsFor = (chamber, game) => {
    const name = chamber.council.name(), everybody = (0, civilizations_1.civilizations)(game.players.entries(), game.rules), abouts = (vote) => vote.forcePeace || vote.forceNoTrade || vote.forceWar
        ? everybody.map((player) => ({ player }))
        : vote.assignCity
            ? everybody.flatMap((player) => game.cities
                .getByPlayer(player)
                .filter((city) => !city.destroyed())
                .map((city) => ({
                city,
                other: mostFeltAt(city.tile(), game),
                player,
            }))
                .filter(({ other }) => other !== null &&
                other !== player &&
                everybody.includes(other)))
            : [{}];
    return votesIn(name)
        .filter(({ secretaryGeneral }) => !secretaryGeneral)
        .flatMap((vote) => abouts(vote).map((about) => new Motion_1.default(name, vote.key, game.turn.value(), about)))
        .filter((motion) => (0, exports.mayBePut)(motion, chamber, game));
};
exports.motionsFor = motionsFor;
/** Whether `player` can have none of `motion` even if it's carried, which keeps it from being: it asks something of them. */
const mayDefy = (player, motion, { council, members }, game) => {
    const vote = (0, inForce_1.voteCalled)(motion.kind()), about = motion.player();
    if (council.head() === player || (0, exports.isForSomebody)(vote)) {
        return false;
    }
    // It isn't theirs to say whom they fight.
    if ((vote.forceWar || vote.forcePeace) && (0, vassals_1.isVassal)(player, game)) {
        return false;
    }
    if (vote.openBorders) {
        return members.some((other) => other !== player && !(0, borders_1.haveOpenBorders)(player, other, game));
    }
    if (vote.forceWar) {
        return about !== player && !(0, enemies_1.areEnemies)(player, about, game);
    }
    if (vote.forcePeace) {
        return about === player || atWar(player, about, game);
    }
    return !vote.assignCity || about === player;
};
exports.mayDefy = mayDefy;
/** Does what `motion`, which has been carried, says. */
const carryOut = (motion, { members }, game) => {
    const vote = (0, inForce_1.voteCalled)(motion.kind()), about = motion.player(), others = members.filter((player) => player !== about);
    if ((0, inForce_1.isLasting)(vote) || vote.victory) {
        (0, exports.repeal)(motion.kind(), game);
        game.extension(Motion_1.resolutions).register(motion);
    }
    else if (vote.openBorders) {
        members.forEach((player, index) => members
            .slice(index + 1)
            .filter((other) => !(0, borders_1.haveOpenBorders)(player, other, game))
            .forEach((other) => (0, openBorders_1.openBordersBetween)(player, other, game)));
    }
    else if (vote.forcePeace) {
        others
            // Whoever serves somebody is at peace once they are.
            .filter((player) => atWar(player, about, game) && !(0, vassals_1.isVassal)(player, game))
            .forEach((player) => (0, wars_1.endWar)(player, about, game));
    }
    else if (vote.forceNoTrade) {
        others
            .filter((player) => (0, stopTrading_1.sharedBy)(player, about, game).length > 0)
            .forEach((player) => (0, stopTrading_1.stopTrading)(player, about, game));
    }
    else if (vote.forceWar) {
        others.forEach((player) => (0, wars_1.goToWar)(player, about, game));
    }
    else if (vote.assignCity) {
        motion.city().transfer(motion.other());
    }
};
exports.carryOut = carryOut;
/** What `kind` of motion did no longer holds. */
const repeal = (kind, game) => {
    const held = game.extension(Motion_1.resolutions);
    held.unregister(...held.filter((motion) => motion.kind() === kind));
};
exports.repeal = repeal;
//# sourceMappingURL=kinds.js.map