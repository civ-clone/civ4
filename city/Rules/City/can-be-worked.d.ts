import CanBeWorked from '@civ-clone/core-city/Rules/CanBeWorked';
import { Game } from '@civ-clone/core-game';
/** Besides what's so in any game. */
export declare const getRules: ({
  playerResearch,
}: Pick<Game, 'playerResearch'>) => CanBeWorked[];
export default getRules;
