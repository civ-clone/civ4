import Cost from '@civ-clone/core-city-growth/Rules/Cost';
import { Game } from '@civ-clone/core-game';
/** The food a city of `size` stores before it grows. */
export declare const foodToGrow: (size: number) => number;
export declare const getRules: (
  game: Pick<Game, 'clients' | 'difficulty' | 'playerResearch'>
) => Cost[];
export default getRules;
