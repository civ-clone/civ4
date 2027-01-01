import CivilDisorder from '@civ-clone/core-city-happiness/Rules/CivilDisorder';
import { Game } from '@civ-clone/core-game';
/** No city does anything while its player's people are between one way of being governed and the next. */
export declare const getRules: (
  game: Pick<Game, 'extension'>
) => CivilDisorder[];
export default getRules;
