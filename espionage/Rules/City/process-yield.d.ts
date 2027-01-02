import { Game } from '@civ-clone/core-game';
import ProcessYield from '@civ-clone/core-city/Rules/ProcessYield';
/**
 * What a city makes of espionage goes with the rest of its player's, to be shared out once they all have. It's taken with its
 *  food, as its culture is: only a city's food, production and trade are ever brought in by themselves.
 */
export declare const getRules: (
  game: Pick<Game, 'extension'>
) => ProcessYield[];
export default getRules;
