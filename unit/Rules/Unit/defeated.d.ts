import Defeated from '@civ-clone/core-unit/Rules/Defeated';
import { Game } from '@civ-clone/core-game';
/** Only the beaten unit is lost, wherever it stood and whoever stood with it. */
export declare const getRules: ({
  engine,
  rules,
}: Pick<Game, 'engine' | 'rules'>) => Defeated[];
export default getRules;
