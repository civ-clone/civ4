import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** Whether `unit` is an animal, which keeps to where nobody lives. */
export declare const isAnimal: (unit: Unit) => boolean;
/** Whether `tile` is nobody's, which is all an animal comes near, even to attack. */
export declare const isWild: (
  tile: Tile,
  { cities }: Pick<Game, 'cities'>
) => boolean;
/** Whether an animal goes onto `tile`: a wild one with nothing on it of interest to anybody, and no one there. */
export declare const isForAnimals: (
  tile: Tile,
  game: Pick<Game, 'cities' | 'terrainFeatures' | 'tileImprovements' | 'units'>
) => boolean;
