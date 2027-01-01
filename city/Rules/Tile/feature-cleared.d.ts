import FeatureCleared from '../../../improvements/Rules/FeatureCleared';
import { Game } from '@civ-clone/core-game';
/** What a city `distance` away gets out of clearing `feature`, by who holds the land it's on. */
export declare const productionFrom: (
  feature: string,
  distance: number,
  isOurs: boolean
) => number;
/** The wood goes to the city that works the tile, or else to the nearest of whoever cleared it. */
export declare const getRules: (
  game: Pick<Game, 'cities' | 'extension' | 'workedTiles'>
) => FeatureCleared[];
export default getRules;
