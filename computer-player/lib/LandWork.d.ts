import { Amounts } from '../../world/Rules/Tile/yield';
import { KnownImprovement } from '../../improvements/improvementTable';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { TerrainJobValue } from '@civ-clone/base-strategy-terrain-work/lib/Unit/terrainWork';
import Tile from '@civ-clone/core-world/Tile';
/** What a point of food, one of production and one of commerce are worth to a city. */
export type Weights = Required<Amounts>;
/** What joining a resource to the cities is worth, by an improvement that makes it of use or a road to it. */
export declare const RESOURCE = 6;
/** What improving a tile no citizen works yet is worth, against one that is worked. */
export declare const UNWORKED = 0.5;
/** How much more one improvement has to be worth than another for it to take its place. */
export declare const WORTH_CHANGING = 3;
/** What `city` is short of: food while it has room to grow and hardly does, and production while it hardly builds. */
export declare const weightsOf: (city: City) => Weights;
/** The land work worth doing, for one game. */
export declare class LandWork {
  #private;
  constructor(game: Game);
  /** What `tile` is worth to somebody with `known` on it, over what it makes as nature left it. */
  private worthWith;
  /** What of `tile` goes when `job` is done there: what its trees gave. */
  private clears;
  /**
   * The improvement most worth having on `tile`, of those `player` could begin there, and how much better that is. Each of
   *  their Workers looks over all of their land, so it's worked out once a turn for each tile, and again as what's on
   *  it, whose it is, or their advances or civics change. Water that reaches it waits until the next turn.
   */
  best(tile: Tile, player: Player): [KnownImprovement, number] | null;
  private bestFor;
  private hasRoute;
  /** A resource needs a road to get to the cities, but is no use to them before it's worked. */
  private wantsRoad;
  /** The jobs on `tile` that are worth doing. */
  jobs(tile: Tile, player: Player): TerrainJobValue[];
  /**
   * Whether a worker may do `job` on `tile` of its own accord: nothing where an enemy is near, nor what the shared
   *  computer players know of Civ1's land, nor a route before the land in use is seen to. A person's Workers on Automate may, as one with nothing it may do is
   *  handed back.
   */
  allows(tile: Tile, player: Player, job: string): boolean;
}
export default LandWork;
