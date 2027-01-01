import Advance from '@civ-clone/core-science/Advance';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
/** What a price is read from: the players, whom each has met, what they know, the level and the world. */
export type CostContext = Pick<
  Game,
  | 'clients'
  | 'difficulty'
  | 'interactions'
  | 'landMasses'
  | 'playerResearch'
  | 'players'
  | 'rules'
>;
/** The numbers an advance's price is worked out from. */
export type CostTerms = {
  /** The advance's own cost. */
  cost: number;
  /** The level's and the world size's rates, in percent. */
  rates: number[];
  /** How many civilizations the player has met know it, of how many there are, the player's own among them. */
  knownBy: number;
  civilizations: number;
  /** How many of the advances that each would do to lead to it the player knows. */
  ways: number;
};
/**
 * The price in beakers. The more of the others know it, and the more ways the player has to it, the quicker it's
 *  learnt: the game adds that to each turn's research, and it comes off the price here, which is as many turns. So the
 *  price shown is what's left to find, and what each city brings is a whole number.
 */
export declare const priceOf: ({
  cost,
  rates,
  knownBy,
  civilizations,
  ways,
}: CostTerms) => number;
/** What `advance` would cost `player` with nobody and nothing to help them to it. */
export declare const listPrice: (
  advance: typeof Advance,
  player: Player,
  context: CostContext
) => number;
/** What `advance` costs `playerResearch`'s player now. */
export declare const researchCost: (
  advance: typeof Advance,
  playerResearch: PlayerResearch,
  context: CostContext
) => number;
