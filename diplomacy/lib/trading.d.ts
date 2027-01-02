import { Game } from '@civ-clone/core-game';
import Advance from '@civ-clone/core-science/Advance';
import { LeaderEntry } from '../../tables/leaders';
import Player from '@civ-clone/core-player/Player';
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
export declare const knowsTrading: (
  player: Player,
  what: Tradable,
  { playerResearch }: Pick<Game, 'playerResearch'>
) => boolean;
/** Whether `player`'s leader feels too little for `other` to give them what it keeps for those it feels more for. */
export declare const refusesFor: (
  player: Player,
  other: Player,
  what: RefusedAt,
  game: Game
) => boolean;
/** What `player` has learnt that `other` could make something of: it has all that goes before it. */
export declare const advancesFor: (
  player: Player,
  other: Player,
  { playerResearch }: Pick<Game, 'playerResearch'>
) => (typeof Advance)[];
/**
 * Whether `player`'s leader would keep `advance` from `other`, whatever it had for it: it doesn't care for them enough, it
 *  would be among the first to let it out of its hands, or they've had too many from everybody already, and `more` at once.
 */
export declare const keepsAdvance: (
  player: Player,
  other: Player,
  advance: typeof Advance,
  game: Game,
  more?: number
) => boolean;
/** Whether the game has somewhere for leaders to trade, as with the Deals add-on: its rules let somebody talk to them. */
export declare const hasDeals: ({ rules }: Pick<Game, 'rules'>) => boolean;
/**
 * Whether a person who plays `other` has any way to talk to `player`'s leader, as where the game has its deals. Not whether
 *  it would hear them just now, which it won't in a war's first turns: what counts is that there's a way for one to end.
 */
export declare const mayAskForPeace: (
  player: Player,
  other: Player,
  { rules }: Pick<Game, 'rules'>
) => boolean;
