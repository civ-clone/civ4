import Council, { councils } from '@civ-clone/base-council/Council';
import { Chamber, chamberOf, seatOf } from './chamber';
import {
  PROPOSE,
  canBeDone,
  carryOut,
  electionOf,
  isForSomebody,
  mayBePut,
  mayDefy,
  motionsFor,
  repeal,
} from './kinds';
import {
  ask,
  askForVote,
  castVote,
  choiceOf,
  close,
  count,
  isOpen,
  motionsBefore,
  put,
} from '@civ-clone/base-council/voting';
import { computerVote, wouldPropose } from './computerVote';
import { isLasting, voteCalled } from './inForce';
import { religionsIn, stateReligionOf } from '../../religion/lib/religions';
import { Choice } from '@civ-clone/base-council/Ballot';
import City from '@civ-clone/core-city/City';
import Client from '@civ-clone/core-client/Client';
import { Game } from '@civ-clone/core-game';
import Motion, { resolutions } from '@civ-clone/base-council/Motion';
import Player from '@civ-clone/core-player/Player';
import { buildingTable } from '../../buildings/buildingTable';
import { cityStrains } from '@civ-clone/base-city-strain/CityStrain';
import { defines } from '../../tables/defines';
import { isComputer } from '../../diplomacy/lib/isComputer';
import { makeContact } from '@civ-clone/base-diplomacy-interaction-contact/makeContact';
import { remember } from '@civ-clone/base-attitude';
import { voteSources } from '../../tables/voteSources';

/** What came of a vote, for those who'd like to know. */
export interface Outcome {
  passed: boolean;
  /** Who it's for, where it's for somebody: whoever has the most, whether or not that's enough. */
  winner: Player | null;
  needed: number;
  possible: number;
  votes: { choice: Choice; votes: number; voter: Player }[];
  /** Those who'd have none of it, and kept it from being carried. */
  defiedBy: Player[];
}

/** How many turns after it's put a motion waits for those who haven't said anything. */
const TURNS_TO_ANSWER = 2;

/** When a council that has nowhere to meet is due. */
const NEVER = -1;

export const isSitting = (council: Council): boolean => council.due() !== NEVER;

/** Puts `motion` to its council, and has those who don't have to be asked say what they make of it. */
const putTo = (motion: Motion, chamber: Chamber, game: Game): void => {
  put(motion, game);
  haveComputersVote(motion, chamber, game);
};

const haveComputersVote = (
  motion: Motion,
  chamber: Chamber,
  game: Game
): void =>
  chamber.members
    .filter(
      (player) =>
        isComputer(player, game) && choiceOf(motion, player, game) === null
    )
    .forEach((player) =>
      vote(player, motion, computerVote(player, motion, chamber, game), game)
    );

/** `player` says `choice` to `motion`, and whoever it does any good or harm remembers it. */
const vote = (
  player: Player,
  motion: Motion,
  choice: Choice,
  game: Game
): void => {
  if (castVote(motion, player, choice, game)) {
    noteVote(player, motion, choice, game);
  }
};

const noteVote = (
  player: Player,
  motion: Motion,
  choice: Choice,
  game: Game
): void => {
  const about = motion.player();

  if (choice instanceof Player) {
    remember(game, choice, player, 'VotedForUs', 1);
  } else if (
    voteCalled(motion.kind()).assignCity &&
    about !== player &&
    ['yes', 'no'].includes(choice)
  ) {
    remember(
      game,
      about!,
      player,
      choice === 'yes' ? 'VotedAgainstUs' : 'VotedForUs',
      1
    );
  }
};

/** What `player`'s people think of it having had none of what was carried, for a while. */
const defy = (
  player: Player,
  { council, religion }: Chamber,
  game: Game
): void => {
  game.cities.getByPlayer(player).forEach((city: City): void => {
    const religions = religionsIn(city, game);

    if (religion === null || religions.includes(religion)) {
      game
        .extension(cityStrains)
        .forCity(city)
        .defy(
          Math.floor(
            defines.DEFY_RESOLUTION_ANGER_DIVISOR /
              (religion === null ? 1 : religions.length)
          )
        );
    }
  });
  council.castOut(player);
};

const countVotes = (
  motion: Motion,
  { candidates, members, needed, possible, votesOf }: Chamber,
  game: Game
): Outcome => {
  const entry = voteCalled(motion.kind()),
    worth = (voter: Player): number => votesOf(voter, entry),
    votes = members.map((voter) => ({
      choice: choiceOf(motion, voter, game) ?? ('abstain' as Choice),
      voter,
      votes: worth(voter),
    })),
    totals = count(motion, worth, game),
    [winner, most] = [...totals]
      .filter(
        (total): total is [Player, number] =>
          // Who stood may be out of the game since, or have no vote left.
          total[0] instanceof Player &&
          candidates.includes(total[0]) &&
          total[1] > 0
      )
      .sort(([, one], [, other]) => other - one)[0] ?? [null, 0],
    enough =
      (isForSomebody(entry) ? most : totals.get('yes') ?? 0) >= needed(entry) &&
      // Nothing is carried by nobody.
      votes.some(({ choice }) => choice === 'yes' || choice instanceof Player),
    defiedBy = enough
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

const decide = (motion: Motion, chamber: Chamber, game: Game): void => {
  const { council, members } = chamber,
    entry = voteCalled(motion.kind()),
    outcome = countVotes(motion, chamber, game),
    { defiedBy, passed, votes, winner } = outcome;

  close(motion, game);

  if (entry.secretaryGeneral) {
    council.setHead(passed ? winner : null);

    if (!passed) {
      council.setHeadDue(0);
    }
  } else if (passed) {
    votes
      .filter(({ choice }) => choice === 'yes')
      .forEach(({ voter }) => council.forgive(voter));
    carryOut(
      entry.victory
        ? new Motion(council.name(), motion.kind(), motion.turn(), {
            player: winner,
          })
        : motion,
      chamber,
      game
    );
  } else {
    defiedBy.forEach((player) => defy(player, chamber, game));

    // What was carried before, and isn't again, is at an end.
    if (isLasting(entry)) {
      repeal(motion.kind(), game);
    }
  }

  game.engine.emit('council:decided', motion, outcome, members);
};

/** Whether everybody has said what they make of `motion`, or had long enough to. */
const isReady = (motion: Motion, { members }: Chamber, game: Game): boolean =>
  game.turn.value() - motion.turn() >= TURNS_TO_ANSWER ||
  members.every((player) => choiceOf(motion, player, game) !== null);

/** When something else may next be put to `council`. */
const putOff = (council: Council, game: Game): void => {
  const { voteInterval } = voteSources.find(
    ({ key }) => key === council.name()
  )!;

  // It waits that many turns, and sits on the next.
  council.setDue(game.turn.value() + voteInterval + 1);
};

/** Everybody who sits in a council has met everybody else there, those who've only just come with them. */
const introduce = ({ members }: Chamber, game: Game): void =>
  members.forEach((player, index) =>
    members
      .slice(index + 1)
      .forEach((other) =>
        makeContact(game.interactions, player, other, game.rules, game.turn)
      )
  );

/** Something else is to be voted on: who heads the council, every so often, and otherwise whatever they choose. */
const open = (chamber: Chamber, game: Game): void => {
  const { council } = chamber,
    head = council.head();

  putOff(council, game);

  introduce(chamber, game);

  if (council.headDue() === 0) {
    council.setHeadDue(defines.DIPLO_VOTE_SECRETARY_GENERAL_INTERVAL);
    putTo(
      new Motion(
        council.name(),
        electionOf(council.name()).key,
        game.turn.value()
      ),
      chamber,
      game
    );

    return;
  }

  council.setHeadDue(council.headDue() - 1);

  if (head === null) {
    return;
  }

  const motions = motionsFor(chamber, game);

  if (motions.length === 0) {
    council.setDue(game.turn.value());

    return;
  }

  if (!isComputer(head, game)) {
    put(
      new Motion(council.name(), PROPOSE, game.turn.value(), { player: head }),
      game
    );

    return;
  }

  // Not again what already holds: only a person thinks of having it voted down.
  const wanted = motions.filter(
    (motion) =>
      !holds(motion, game) && wouldPropose(head, motion, chamber, game)
  );

  if (wanted.length > 0) {
    putTo(wanted[Math.floor(game.rng() * wanted.length)], chamber, game);
  }
};

const holds = (motion: Motion, game: Game): boolean =>
  isLasting(voteCalled(motion.kind())) &&
  game.extension(resolutions).some((held) => held.kind() === motion.kind());

/**
 * The council called `name` is founded, if it hasn't been, as the building it meets in is built in `seat`: for good on its
 *  builder's religion, where it's the Apostolic Palace. With none to found that on, it waits for its owner to have one.
 */
export const found = (name: string, seat: City, game: Game): Council | null => {
  const all = game.extension(councils),
    needsReligion = buildingTable.some(
      ({ entry }) => entry.diploVoteType === name && entry.stateReligion
    ),
    basis = needsReligion
      ? stateReligionOf(seat.player(), game)?.entry.key ?? null
      : null;

  if (
    (needsReligion && basis === null) ||
    all.some((council) => council.name() === name)
  ) {
    return null;
  }

  const council = new Council(name, game.turn.value(), basis);

  all.register(council);
  game.engine.emit('council:founded', council, seat);

  return council;
};

/** The councils there are: one for each building that has one, for good once it has stood. */
const convene = (game: Game): Council[] =>
  voteSources
    .map(({ key }): Council | null => {
      const all = game.extension(councils),
        seat = seatOf(key, game);
      const council =
        all.entries().find((council) => council.name() === key) ?? null;

      if (seat === null) {
        if (council !== null && isSitting(council)) {
          council.setDue(NEVER);
          motionsBefore(key, game).forEach((motion) => close(motion, game));
        }

        return null;
      }

      if (council === null) {
        return found(key, seat, game);
      }

      if (!isSitting(council)) {
        council.setDue(game.turn.value());
      }

      return council;
    })
    .filter((council): council is Council => council !== null);

/** The turn's business in every council: what has been voted on is counted, and something else is put to it when it's time. */
export const sit = (game: Game): void =>
  convene(game).forEach((council): void => {
    const now = (): Chamber => chamberOf(council, game),
      head = council.head();

    if (head !== null && !now().members.includes(head)) {
      council.setHead(null);
      council.setHeadDue(0);
    }

    motionsBefore(council.name(), game).forEach((motion): void => {
      if (motion.kind() === PROPOSE) {
        // They had their chance, or it's somebody else's now.
        if (
          motion.player() !== council.head() ||
          game.turn.value() - motion.turn() >= TURNS_TO_ANSWER
        ) {
          close(motion, game);
        }

        return;
      }

      const chamber = now();

      introduce(chamber, game);

      if (!canBeDone(motion, chamber, game)) {
        close(motion, game);
        game.engine.emit('council:cancelled', motion, chamber.members);

        return;
      }

      // For somebody who has left a person's place since.
      haveComputersVote(motion, chamber, game);

      if (isReady(motion, chamber, game)) {
        decide(motion, chamber, game);
      }
    });

    if (
      motionsBefore(council.name(), game).length === 0 &&
      game.turn.value() >= council.due()
    ) {
      open(now(), game);
    }
  });

/** What `player` may say to `motion`. */
export const choicesFor = (
  player: Player,
  motion: Motion,
  chamber: Chamber,
  game: Game
): Choice[] =>
  isForSomebody(voteCalled(motion.kind()))
    ? [...chamber.candidates, 'abstain']
    : [
        'yes',
        'no',
        ...(mayDefy(player, motion, chamber, game) ? ['never' as const] : []),
        'abstain',
      ];

/** What's said of `motion` to those who are asked about it. */
const toldOf = (motion: Motion, player: Player, chamber: Chamber): object => {
  const entry = voteCalled(motion.kind());

  return {
    council: motion.council(),
    needed: chamber.needed(entry),
    possible: chamber.possible(entry),
    votes: chamber.votesOf(player, entry),
  };
};

const askToVote = async (
  player: Player,
  motion: Motion,
  council: Council,
  game: Game
): Promise<void> => {
  const chamber = chamberOf(council, game);

  if (!chamber.members.includes(player)) {
    return;
  }

  introduce(chamber, game);

  if (
    // Somebody new there may never have met whom it's about, outside it: it's called off, then, when they next sit.
    canBeDone(motion, chamber, game) &&
    (await askForVote(
      motion,
      player,
      choicesFor(player, motion, chamber, game),
      toldOf(motion, player, chamber),
      game
    ))
  ) {
    noteVote(player, motion, choiceOf(motion, player, game)!, game);
  }
};

/** Asks `player`, who heads `council`, what to put to it. */
const askToPropose = async (
  player: Player,
  asked: Motion,
  council: Council,
  game: Game
): Promise<void> => {
  introduce(chamberOf(council, game), game);

  const motion = await ask(
    asked,
    player,
    'council.propose',
    [...motionsFor(chamberOf(council, game), game), null],
    { council: council.name(), inForce: heldIn(council, game) },
    game
  );

  if (motion === undefined || !isOpen(asked, game)) {
    return;
  }

  close(asked, game);

  // Things may have changed while they thought about it.
  const chamber = chamberOf(council, game);

  introduce(chamber, game);

  if (
    motion === null ||
    council.head() !== player ||
    !mayBePut(motion, chamber, game)
  ) {
    return;
  }

  const put = new Motion(council.name(), motion.kind(), game.turn.value(), {
    city: motion.city(),
    other: motion.other(),
    player: motion.player(),
  });

  putTo(put, chamber, game);

  if (isForSomebody(voteCalled(put.kind()))) {
    await askToVote(player, put, council, game);
  } else {
    vote(player, put, 'yes', game);
  }
};

/** The kinds of motion `council` has carried that still hold. */
const heldIn = (council: Council, game: Game): string[] =>
  game
    .extension(resolutions)
    .filter((motion) => motion.council() === council.name())
    .map((motion) => motion.kind());

/** What each person's page has been asked and hasn't answered: none of these fails. */
const unanswered = new WeakMap<Client, Promise<void>>();

/**
 * Asks `player`, a person, for whatever their councils are waiting for, unless they're being asked already. Settles once
 *  they've answered it all, whoever had them asked.
 */
export const askPerson = async (player: Player, game: Game): Promise<void> => {
  const [client] = game.clients.getBy('player', player);

  if (client === undefined) {
    return;
  }

  const before = unanswered.get(client),
    // One council's doesn't wait for another's, nor fail with it.
    questions = game
      .extension(councils)
      .filter(isSitting)
      .flatMap((council) =>
        motionsBefore(council.name(), game).map((motion) =>
          (motion.kind() !== PROPOSE
            ? askToVote(player, motion, council, game)
            : motion.player() === player
            ? askToPropose(player, motion, council, game)
            : Promise.resolve()
          ).catch(console.error)
        )
      ),
    answered = Promise.all([before, ...questions]).then((): void => {
      if (unanswered.get(client) === answered) {
        unanswered.delete(client);
      }
    });

  unanswered.set(client, answered);
  await answered;
};

export default sit;
