import Approach, { ApproachKind } from '../Approach';
import {
  OfferRefused,
  makeOffer,
  standingOffer,
  takeNews,
} from '@civ-clone/base-diplomacy/lib/offers';
import {
  goToWar,
  mayDeclareWar,
  plan,
  planFor,
} from '../../diplomacy/lib/wars';
import { remember, remembered, setRemembered } from '@civ-clone/base-attitude';
import Approaching from '../Rules/Approaching';
import GoldTerm from '@civ-clone/base-deal-term-gold/GoldTerm';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { areEnemies } from '../../diplomacy/lib/enemies';
import { dependenciesOf } from '../../diplomacy/lib/dependencies';
import { powerOf } from '../../power/lib/power';
import { shareLand } from '../../diplomacy/lib/land';
import { temperOf } from '../../diplomacy/lib/leaders';

/** What a leader remembers of somebody it came to, by what it came for: if they gave it what it asked, and if they didn't. */
const REMEMBERED: {
  [kind in ApproachKind]?: [accepted: string, refused: string];
} = {
  AskForHelp: ['GiveHelp', 'RefusedHelp'],
  CivicPressure: ['AcceptedCivic', 'DeniedCivic'],
  DemandTribute: ['AcceptDemand', 'RejectedDemand'],
  JoinWar: ['AcceptedJoinWar', 'DeniedJoinWar'],
  ReligionPressure: ['AcceptedReligion', 'DeniedReligion'],
  StopTrading: ['AcceptedStopTrading', 'DeniedStopTrading'],
};

/** What the turn a leader may next come about something from is remembered by. */
const notBefore = (why: ApproachKind): string => `not-before:${why}`;

/**
 * `leader` comes to `person` with something, if it has anything to come with that its own numbers have it think of just now.
 *  Answers what it put to them, which waits on them as any offer does.
 */
export const approach = (
  leader: Player,
  person: Player,
  game: Game
): Approach | null => {
  const dependencies = dependenciesOf(game),
    { contactDelays = {}, contactRands = {} } = temperOf(leader),
    now = game.turn.value();

  if (standingOffer(dependencies, leader, person) !== null) {
    return null;
  }

  const fighting = areEnemies(leader, person, game);

  for (const { atWar = false, deal, often, why } of game.rules.process(
    Approaching,
    leader,
    person
  )) {
    const once = contactRands[often ?? why] ?? 0;

    if (
      atWar !== fighting ||
      once <= 0 ||
      remembered(game, leader, person, notBefore(why)) > now ||
      game.rng() * once >= 1
    ) {
      continue;
    }

    const put = deal();

    if (put === null) {
      continue;
    }

    const made = makeOffer(
      dependencies,
      put,
      (of, rules, turn) => new Approach(of, why, rules, turn)
    );

    if (!(made instanceof OfferRefused)) {
      setRemembered(
        game,
        leader,
        person,
        notBefore(why),
        now + (contactDelays[often ?? why] ?? 0)
      );

      return made as Approach;
    }
  }

  return null;
};

// Somebody who won't be told may find it comes to a war, at once or before long.
const rebuked = (leader: Player, person: Player, game: Game): boolean => {
  const { demandRebukedSneakProb = 0, demandRebukedWarProb = 0 } =
    temperOf(leader);

  if (
    !mayDeclareWar(leader, person, game) ||
    powerOf(leader, game) <= powerOf(person, game)
  ) {
    return false;
  }

  // It may have had one in mind already.
  const getReady = (): void => {
    if (planFor(leader, person, game) === null) {
      plan(leader, person, 'limited', game);
    }
  };

  if (
    shareLand(leader, person, game) &&
    game.rng() * 100 < demandRebukedWarProb
  ) {
    getReady();

    return goToWar(leader, person, game);
  }

  if (game.rng() * 100 < demandRebukedSneakProb) {
    getReady();
  }

  return false;
};

/** `leader` hears what became of whatever it came to people with, and takes it as it will. */
export const takeAnswers = (leader: Player, game: Game): void =>
  takeNews(dependenciesOf(game), leader)
    .filter((offer): offer is Approach => offer instanceof Approach)
    .forEach((offer): void => {
      const person = offer.to(),
        why = offer.why(),
        [accepted, refused] = REMEMBERED[why] ?? [],
        // No answer is one too. That it couldn't be done any more is nobody's doing, but for gold they no longer have.
        isRefused =
          offer.outcome() === 'declined' ||
          offer.lapse() === 'unanswered' ||
          (offer.lapse() === 'invalid' &&
            why === 'DemandTribute' &&
            offer
              .deal()
              .terms()
              .some((term) => term instanceof GoldTerm) &&
            !areEnemies(leader, person, game));

      if (offer.outcome() === 'accepted') {
        if (accepted !== undefined) {
          remember(game, leader, person, accepted, 1);
        }

        return;
      }

      if (!isRefused || refused === undefined) {
        return;
      }

      // A war is answer enough.
      if (why !== 'DemandTribute' || !rebuked(leader, person, game)) {
        remember(game, leader, person, refused, 1);
      }
    });
