import Created from '@civ-clone/core-city/Rules/Created';
import { Game } from '@civ-clone/core-game';
/** Whatever grows where a city is founded goes, and is no use to it. */
export declare const getRules: ({
  rules,
  terrainFeatures,
}: Pick<Game, 'rules' | 'terrainFeatures'>) => Created[];
export default getRules;
