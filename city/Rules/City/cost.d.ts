import Cost from '@civ-clone/core-city/Rules/Cost';
import { Game } from '@civ-clone/core-game';
export declare const getRules: ({
  cityBuilds,
  cityGrowth,
  rules,
}: Pick<Game, 'cityBuilds' | 'cityGrowth' | 'rules'>) => Cost[];
export default getRules;
