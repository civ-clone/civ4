import { Game } from '@civ-clone/core-game';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
type JobGame = Pick<
  Game,
  'interactions' | 'pendingEffects' | 'rules' | 'terrainFeatures' | 'units'
>;
/** A job is left as soon as it couldn't be begun: what it needed has gone, somebody has done better, or peace was made. */
export declare const getRules: (game: JobGame) => TurnStart[];
export default getRules;
