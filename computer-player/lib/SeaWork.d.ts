import { Game } from '@civ-clone/core-game';
import { KnownJob } from '../../unit/workerJobs';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
/** A water worth working, and the job that does it. */
export interface SeaSite {
  job: KnownJob['job'];
  tile: Tile;
}
/** What there is for a player's Work Boats to do, in one game. */
export declare class SeaWork {
  #private;
  constructor(game: Game);
  private sitesOf;
  /** Everything in `player`'s waters they know how to fetch, that nobody has. */
  sites(player: Player): SeaSite[];
}
export default SeaWork;
