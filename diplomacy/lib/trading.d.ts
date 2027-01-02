import { Game } from '@civ-clone/core-game';
import { LeaderEntry } from '../../tables/leaders';
import Player from '@civ-clone/core-player/Player';
/** What an advance lets whoever knows it trade, by the table's name for it. */
export type Tradable =
  | 'defensivePactTrading'
  | 'goldTrading'
  | 'mapTrading'
  | 'openBordersTrading'
  | 'techTrading';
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
