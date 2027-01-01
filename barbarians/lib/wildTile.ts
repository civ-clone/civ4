import { Game } from '@civ-clone/core-game';
import { Stretch } from './lands';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
import { apart } from '../../world/lib/apart';
import { featureEntry } from '../../world/terrainTable';
import { isPeak } from '../../world/lib/onTile';

/** How many places are looked at before giving up, which on a small island is often. */
const TRIES = 100;

/** Whether any unit at all is within `range` of `tile`. */
export const isNearAnybody = (
  tile: Tile,
  range: number,
  { units }: Pick<Game, 'units'>
): boolean =>
  [tile, ...tile.getSurroundingArea(range).entries()].some(
    (near) =>
      apart(tile, near).across <= range && units.getByTile(near).length > 0
  );

/** Somewhere in `stretch` that nobody's watching and nobody's near, taken by chance, if one turns up. */
export const wildTile = (
  world: World,
  stretch: Stretch,
  range: number,
  watched: ReadonlySet<Tile>,
  game: Pick<Game, 'rng' | 'terrainFeatures' | 'units'>,
  suits: (tile: Tile) => boolean = () => true
): Tile | null => {
  for (let tried = 0; tried < TRIES; tried++) {
    const tile = world.get(
      Math.floor(game.rng() * world.width()),
      Math.floor(game.rng() * world.height())
    );

    if (
      stretch.tiles.has(tile) &&
      !watched.has(tile) &&
      !isPeak(tile) &&
      !game.terrainFeatures
        .getByTerrain(tile.terrain())
        .some((feature) => featureEntry(feature)?.impassable) &&
      suits(tile) &&
      !isNearAnybody(tile, range, game)
    ) {
      return tile;
    }
  }

  return null;
};

export default wildTile;
