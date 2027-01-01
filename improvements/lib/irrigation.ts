import { rememberedOf } from '../../world/lib/forgetYields';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import { advanceTable } from '../../science/advanceTable';
import { hasFreshWater } from '../../world/lib/freshWater';
import { isHill } from '../../world/lib/onTile';
import { knownImprovement } from '../improvementTable';
import { tileOwners } from '@civ-clone/core-territory/TileOwner';

type Irrigated = Pick<
  Game,
  | 'cities'
  | 'extension'
  | 'players'
  | 'playerResearch'
  | 'terrainFeatures'
  | 'tileImprovements'
>;

const spreading = advanceTable.filter(({ entry }) => entry.irrigation),
  needless = advanceTable.filter(({ entry }) => entry.ignoreIrrigation),
  knowsAny = (
    { playerResearch }: Irrigated,
    player: Player,
    advances: typeof advanceTable
  ): boolean =>
    advances.some(({ advance }) =>
      playerResearch.getByPlayer(player).completed(advance)
    );

/** Whether `player` farms land with no water near. */
export const needsNoIrrigation = (game: Irrigated, player: Player): boolean =>
  knowsAny(game, player, needless);

/** Whether water could go on from `tile`, if it had any: across a farm, or a city that isn't on a hill. */
export const isChannel = (game: Irrigated, tile: Tile): boolean =>
  (game.cities.getByTile(tile) !== null &&
    !isHill(tile, game.terrainFeatures)) ||
  game.tileImprovements
    .getByTile(tile)
    .some(
      (improvement) => knownImprovement(improvement)?.entry.carriesIrrigation
    );

// And does, as its owner knows how.
const carries = (game: Irrigated, tile: Tile): boolean => {
  if (!isChannel(game, tile)) {
    return false;
  }

  const owner = game.extension(tileOwners).ownerOf(tile);

  return owner !== null && knowsAny(game, owner, spreading);
};

/**
 * Whether water has come to `tile`, across it and any number like it, from fresh water. It's the same for all that are
 *  joined, so it's worked out once for them together.
 */
export const isIrrigated = (game: Irrigated, tile: Tile): boolean => {
  const known = rememberedOf<boolean>(game, 'irrigated'),
    before = known.get(tile);

  if (before !== undefined) {
    return before;
  }

  const channel = new Set<Tile>(carries(game, tile) ? [tile] : []);

  for (const along of channel) {
    along
      .getNeighbours()
      .filter((beside) => !channel.has(beside) && carries(game, beside))
      .forEach((beside) => channel.add(beside));
  }

  const wet = [...channel].some((along) =>
    hasFreshWater(along, game.terrainFeatures)
  );

  [tile, ...channel].forEach((along) => known.set(along, wet));

  return wet;
};

/** Whether `tile` has water to farm with: its own, or what comes from beside it. */
export const hasIrrigation = (game: Irrigated, tile: Tile): boolean =>
  hasFreshWater(tile, game.terrainFeatures) ||
  tile.getNeighbours().some((beside) => isIrrigated(game, beside));

/**
 * The tiles whose water may be other than it was, if `tiles` have become a farm, a city, a lake or somebody's, or stopped
 *  being one: each farm joined to them, and what's beside those.
 */
export const watered = (game: Irrigated, ...tiles: Tile[]): Tile[] => {
  const channel = new Set<Tile>(tiles),
    beside = new Set<Tile>(tiles);

  for (const along of channel) {
    along.getNeighbours().forEach((next) => {
      beside.add(next);

      if (isChannel(game, next)) {
        channel.add(next);
      }
    });
  }

  return [...beside];
};
