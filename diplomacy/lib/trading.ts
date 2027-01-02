import { AttitudeLevel, attitudeLevel, attitudeLevels } from './attitude';
import { Game } from '@civ-clone/core-game';
import Advance from '@civ-clone/core-science/Advance';
import { LeaderEntry } from '../../tables/leaders';
import MayOpenTalks from '@civ-clone/base-diplomacy/Rules/MayOpenTalks';
import Player from '@civ-clone/core-player/Player';
import { civilizations } from '@civ-clone/base-game-end/lib/civilizations';
import { hasMet } from './hasMet';
import { knownAdvance } from '../../science/advanceTable';
import { levelOf } from '../../difficulty/level';
import { remembered } from '@civ-clone/base-attitude';
import { temperOf } from './leaders';

/** What an advance lets whoever knows it trade, by the table's name for it. */
export type Tradable =
  | 'defensivePactTrading'
  | 'goldTrading'
  | 'mapTrading'
  | 'openBordersTrading'
  | 'techTrading'
  | 'vassalTrading';

/** What a leader refuses anybody it feels no better about than this, by the table's name for it. */
export type RefusedAt = {
  [key in keyof LeaderEntry]: key extends `${string}RefuseAttitudeThreshold`
    ? key
    : never;
}[keyof LeaderEntry] &
  string;

/** Whether `player` has learnt how `what` is traded: one of the two it's between has to have. */
export const knowsTrading = (
  player: Player,
  what: Tradable,
  { playerResearch }: Pick<Game, 'playerResearch'>
): boolean =>
  playerResearch
    .getBy('player', player)
    .some((research) =>
      research
        .complete()
        .some(
          (advance) => knownAdvance(advance.sourceClass())?.entry[what] === true
        )
    );

/** Whether `player`'s leader feels too little for `other` to give them what it keeps for those it feels more for. */
export const refusesFor = (
  player: Player,
  other: Player,
  what: RefusedAt,
  game: Game
): boolean => {
  const refuses = temperOf(player)[what] as AttitudeLevel | undefined;

  return (
    refuses !== undefined &&
    attitudeLevels.indexOf(attitudeLevel(player, other, game)) <=
      attitudeLevels.indexOf(refuses)
  );
};

/** What `player` has learnt that `other` could make something of: it has all that goes before it. */
export const advancesFor = (
  player: Player,
  other: Player,
  { playerResearch }: Pick<Game, 'playerResearch'>
): (typeof Advance)[] => {
  const [ours] = playerResearch.getBy('player', player),
    [theirs] = playerResearch.getBy('player', other);

  return ours === undefined || theirs === undefined
    ? []
    : theirs
        .available()
        .filter((advance) => !advance.repeatable && ours.completed(advance));
};

/**
 * Whether `player`'s leader would keep `advance` from `other`, whatever it had for it: it doesn't care for them enough, it
 *  would be among the first to let it out of its hands, or they've had too many from everybody already, and `more` at once.
 */
export const keepsAdvance = (
  player: Player,
  other: Player,
  advance: typeof Advance,
  game: Game,
  more = 0
): boolean => {
  if (refusesFor(player, other, 'techRefuseAttitudeThreshold', game)) {
    return true;
  }

  // A friend may have any.
  if (attitudeLevel(player, other, game) === 'Friendly') {
    return false;
  }

  const temper = temperOf(player),
    level = levelOf(other, game.difficulty, game.clients),
    met = civilizations(game.players.entries(), game.rules).filter(
      (each) => each !== player && each !== other && hasMet(player, each, game)
    ),
    known = met.filter((each) =>
      game.playerResearch
        .getBy('player', each)
        .some((research) => research.completed(advance))
    ).length,
    wanted =
      (temper.techTradeKnownPercent ?? 0) *
      (1 + (level.techTradeKnownModifier ?? 0) / 100);

  return (
    // Where it knows nobody else, it can't tell.
    (met.length === 0 ? wanted > 0 : (100 * known) / met.length < wanted) ||
    remembered(game, player, other, 'ReceivedTechFromAny') + more >
      (temper.noTechTradeThreshold ?? 0) * (1 + level.noTechTradeModifier / 100)
  );
};

/** Whether the game has somewhere for leaders to trade, as with the Deals add-on: its rules let somebody talk to them. */
export const hasDeals = ({ rules }: Pick<Game, 'rules'>): boolean =>
  rules.get(MayOpenTalks).length > 0;

/**
 * Whether a person who plays `other` has any way to talk to `player`'s leader, as where the game has its deals. Not whether
 *  it would hear them just now, which it won't in a war's first turns: what counts is that there's a way for one to end.
 */
export const mayAskForPeace = (
  player: Player,
  other: Player,
  { rules }: Pick<Game, 'rules'>
): boolean =>
  rules.get(MayOpenTalks).some((rule) => rule.validate(other, player));
