import Created from '@civ-clone/core-diplomacy/Rules/Interaction/Created';
import { Game } from '@civ-clone/core-game';
/** People meet in peace, and stay in it until one of them declares war. */
export declare const getRules: (
  game: Pick<Game, 'interactions' | 'rules'>
) => Created[];
export default getRules;
