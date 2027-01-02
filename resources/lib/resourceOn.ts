import { KnownResource, knownResource } from '../resourceTable';
import Player from '@civ-clone/core-player/Player';
import { Game } from '@civ-clone/core-game';
import { REVEALED, fortuneOf } from '../../events/Fortune';
import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import Tile from '@civ-clone/core-world/Tile';

/** The resource on `tile`, whoever knows of it. */
export const resourceOn = (
  tile: Tile,
  terrainFeatureRegistry: TerrainFeatureRegistry
): KnownResource | null => {
  for (const feature of terrainFeatureRegistry.getByTerrain(tile.terrain())) {
    const known = knownResource(feature);

    if (known !== null) {
      return known;
    }
  }

  return null;
};

/** Whether `player` has learnt to see `resource`, or come upon it. */
export const isRevealed = (
  { entry, revealedBy }: KnownResource,
  player: Player,
  game: Pick<Game, 'extension' | 'playerResearch'>
): boolean =>
  revealedBy === null ||
  game.playerResearch.getByPlayer(player).completed(revealedBy) ||
  fortuneOf(player, `${REVEALED}${entry.key}`, game) > 0;

/** The resource on `tile` as `player` knows it: nothing where they've yet to learn to see it. Nobody in particular sees only what needs no learning. */
export const resourceKnownTo = (
  tile: Tile,
  player: Player | null,
  game: Pick<Game, 'extension' | 'playerResearch' | 'terrainFeatures'>
): KnownResource | null => {
  const known = resourceOn(tile, game.terrainFeatures);

  return known !== null &&
    (player === null
      ? known.revealedBy === null
      : isRevealed(known, player, game))
    ? known
    : null;
};

export default resourceOn;
