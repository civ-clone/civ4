import CanFoundCity from '@civ-clone/core-city/Rules/CanFoundCity';
import { Game } from '@civ-clone/core-game';
export declare const getRules: ({
  cities,
  landMasses,
  terrainFeatures,
}: Pick<Game, 'cities' | 'landMasses' | 'terrainFeatures'>) => CanFoundCity[];
export default getRules;
