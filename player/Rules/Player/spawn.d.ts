import { Game } from '@civ-clone/core-game';
import Spawn from '@civ-clone/core-player/Rules/Spawn';
/** What somebody has to begin with. What they know comes first, as it says who they have with them. */
export declare const getRules: (
  game: Pick<Game, 'clients' | 'difficulty' | 'playerResearch' | 'rules'>
) => Spawn[];
export default getRules;
