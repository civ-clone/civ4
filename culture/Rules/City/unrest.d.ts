import CivilDisorder from '@civ-clone/core-city-happiness/Rules/CivilDisorder';
import { Game } from '@civ-clone/core-game';
/** A city that won't do as it's told makes nothing. */
export declare const getRules: (
  game: Pick<Game, 'extension'>
) => CivilDisorder[];
export default getRules;
