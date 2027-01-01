import Cost from '@civ-clone/core-city/Rules/Cost';
import { Game } from '@civ-clone/core-game';
export declare const getRules: ({
  cityBuilds,
  cityGrowth,
}: Pick<Game, 'cityBuilds' | 'cityGrowth'>) => Cost[];
export default getRules;
