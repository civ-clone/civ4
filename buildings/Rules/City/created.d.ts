import Created from '@civ-clone/core-city/Rules/Created';
import { Game } from '@civ-clone/core-game';
/** A civilization's first city has its Palace, and so has the first it founds after losing every other. */
export declare const getRules: ({
  cityImprovements,
  rules,
}: Pick<Game, 'cityImprovements' | 'rules'>) => Created[];
export default getRules;
