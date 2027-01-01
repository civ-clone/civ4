import { Game } from '@civ-clone/core-game';
import Spawn from '@civ-clone/core-player/Rules/Spawn';
/** What each player knows from the start: what their civilization does, and what the difficulty gives everybody, or only the computer players. */
export declare const getRules: (
  game: Pick<Game, 'clients' | 'difficulty' | 'playerResearch'>
) => Spawn[];
export default getRules;
