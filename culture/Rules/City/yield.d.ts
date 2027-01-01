import { Game } from '@civ-clone/core-game';
import YieldRule from '@civ-clone/core-city/Rules/Yield';
/** What a city's buildings make of culture, long after they're any other use: each for whoever built it, and twice as much once it's old. */
export declare const getRules: (
  game: Pick<Game, 'cityImprovements' | 'extension' | 'year'>
) => YieldRule[];
export default getRules;
