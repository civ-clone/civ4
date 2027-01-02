import End from '@civ-clone/core-turn-based-game/Rules/End';
import { Game } from '@civ-clone/core-game';
/** A ship that's due may never arrive: the fewer casings it left with, the likelier that is. */
export declare const getRules: (
  game: Pick<Game, 'rng' | 'spaceships' | 'turn'>
) => End[];
export default getRules;
