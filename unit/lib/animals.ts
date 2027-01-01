import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { knownImprovement } from '../../improvements/improvementTable';
import { resourceOn } from '../../resources/lib/resourceOn';
import { unitEntry } from '../unitTable';

/** Whether `unit` is an animal, which keeps to where nobody lives. */
export const isAnimal = (unit: Unit): boolean =>
  unitEntry(unit)?.animal === true;

/** Whether `tile` is nobody's, which is all an animal comes near, even to attack. */
export const isWild = (tile: Tile, { cities }: Pick<Game, 'cities'>): boolean =>
  holderOf(tile) === null && cities.getByTile(tile) === null;

/** Whether an animal goes onto `tile`: a wild one with nothing on it of interest to anybody, and no one there. */
export const isForAnimals = (
  tile: Tile,
  game: Pick<Game, 'cities' | 'terrainFeatures' | 'tileImprovements' | 'units'>
): boolean =>
  isWild(tile, game) &&
  resourceOn(tile, game.terrainFeatures) === null &&
  game.tileImprovements
    .getByTile(tile)
    .every((improvement) => knownImprovement(improvement) === null) &&
  game.units.getByTile(tile).length === 0;
