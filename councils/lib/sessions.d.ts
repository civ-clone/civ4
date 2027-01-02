import Council from '@civ-clone/base-council/Council';
import { Chamber } from './chamber';
import { Choice } from '@civ-clone/base-council/Ballot';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Motion from '@civ-clone/base-council/Motion';
import Player from '@civ-clone/core-player/Player';
/** What came of a vote, for those who'd like to know. */
export interface Outcome {
  passed: boolean;
  /** Who it's for, where it's for somebody: whoever has the most, whether or not that's enough. */
  winner: Player | null;
  needed: number;
  possible: number;
  votes: {
    choice: Choice;
    votes: number;
    voter: Player;
  }[];
  /** Those who'd have none of it, and kept it from being carried. */
  defiedBy: Player[];
}
export declare const isSitting: (council: Council) => boolean;
/**
 * The council called `name` is founded, if it hasn't been, as the building it meets in is built in `seat`: for good on its
 *  builder's religion, where it's the Apostolic Palace. With none to found that on, it waits for its owner to have one.
 */
export declare const found: (
  name: string,
  seat: City,
  game: Game
) => Council | null;
/** The turn's business in every council: what has been voted on is counted, and something else is put to it when it's time. */
export declare const sit: (game: Game) => void;
/** What `player` may say to `motion`. */
export declare const choicesFor: (
  player: Player,
  motion: Motion,
  chamber: Chamber,
  game: Game
) => Choice[];
/**
 * Asks `player`, a person, for whatever their councils are waiting for, unless they're being asked already. Settles once
 *  they've answered it all, whoever had them asked.
 */
export declare const askPerson: (player: Player, game: Game) => Promise<void>;
export default sit;
