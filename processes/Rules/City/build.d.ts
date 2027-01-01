import { Game } from '@civ-clone/core-game';
import { Build } from '@civ-clone/core-city-build/Rules/Build';
/** Each needs its advance. */
export declare const getRules: ({
  playerResearch,
}: Pick<Game, 'playerResearch'>) => Build[];
export default getRules;
