import { Amounts, natureOf } from '../../world/Rules/Tile/yield';
import { hasIrrigation, needsNoIrrigation } from './irrigation';
import {
  isHill,
  isPeak,
  isRiverSide,
  riverBetween,
} from '../../world/lib/onTile';
import { Game } from '@civ-clone/core-game';
import { KnownImprovement } from '../improvementTable';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import { featureEntry, terrainEntry } from '../../world/terrainTable';
import { hasFreshWater } from '../../world/lib/freshWater';
import { resourceKnownTo } from '../../resources/lib/resourceOn';

type Played = Pick<
  Game,
  | 'cities'
  | 'extension'
  | 'playerResearch'
  | 'players'
  | 'terrainFeatures'
  | 'tileImprovements'
>;

/** What grows on `tile`, or lies on it, that the features' table has. */
export const growingOn = (
  { terrainFeatures }: Pick<Game, 'terrainFeatures'>,
  tile: Tile
): ReturnType<typeof featureEntry> =>
  terrainFeatures
    .getByTerrain(tile.terrain())
    .map(featureEntry)
    .find((entry) => entry !== null) ?? null;

/**
 * Whether `tile` is somewhere `player` could have the improvement, whatever is there now and whether or not they know
 *  how to make it. A resource it works, that they can see, is enough by itself. Otherwise it has to be a kind of place
 *  the table names, with all else the table asks for.
 */
export const canHave = (
  game: Played,
  tile: Tile,
  { improvement, entry }: KnownImprovement,
  player: Player
): boolean => {
  const growing = growingOn(game, tile),
    hill = isHill(tile, game.terrainFeatures);

  if (
    game.cities.getByTile(tile) !== null ||
    isPeak(tile) ||
    growing?.impassable ||
    growing?.noImprovement ||
    (entry.water === true) !== tile.isWater()
  ) {
    return false;
  }

  const resource = resourceKnownTo(tile, player, game);

  if (
    entry.bonusTypeStructs?.some(
      ({ bonusMakesValid, bonusType }) =>
        bonusMakesValid && bonusType === resource?.entry.key
    )
  ) {
    return true;
  }

  if (
    (entry.requiresFlatlands && hill) ||
    (entry.requiresFeature && growing === null)
  ) {
    return false;
  }

  const ground = terrainEntry(tile.terrain())?.key;

  if (
    !(
      (entry.hillsMakesValid && hill) ||
      (entry.freshWaterMakesValid &&
        hasFreshWater(tile, game.terrainFeatures)) ||
      (entry.riverSideMakesValid && isRiverSide(tile, game.terrainFeatures)) ||
      (ground !== undefined && entry.terrainMakesValids?.[ground] === 1) ||
      (growing !== null && entry.featureMakesValids?.[growing.key] === 1)
    )
  ) {
    return false;
  }

  // One side of a stretch of river turns a mill, not both.
  if (
    entry.requiresRiverSide &&
    !tile
      .getAdjacent()
      .some(
        (beside) =>
          riverBetween(tile, beside, game.terrainFeatures) &&
          !game.tileImprovements
            .getByTile(beside)
            .some((other) => other instanceof improvement)
      )
  ) {
    return false;
  }

  const nature = natureOf(
    tile,
    game.terrainFeatures,
    resource?.entry.yieldChanges
  );

  return (
    (
      Object.entries(entry.prereqNatureYields ?? {}) as [
        keyof Amounts,
        number
      ][]
    ).every(([kind, least]) => nature[kind] >= least) &&
    (!entry.requiresIrrigation ||
      needsNoIrrigation(game, player) ||
      hasIrrigation(game, tile))
  );
};

export default canHave;
