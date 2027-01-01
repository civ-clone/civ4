import { KnownResource, knownResource } from '../resourceTable';
import Player from '@civ-clone/core-player/Player';
import { PlayerResearchRegistry } from '@civ-clone/core-science/PlayerResearchRegistry';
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

/** Whether `player` has learnt to see `resource`. */
export const isRevealed = (
  { revealedBy }: KnownResource,
  player: Player,
  playerResearchRegistry: PlayerResearchRegistry
): boolean =>
  revealedBy === null ||
  playerResearchRegistry.getByPlayer(player).completed(revealedBy);

/** The resource on `tile` as `player` knows it: nothing where they've yet to learn to see it. Nobody in particular sees only what needs no learning. */
export const resourceKnownTo = (
  tile: Tile,
  player: Player | null,
  {
    playerResearch,
    terrainFeatures,
  }: {
    playerResearch: PlayerResearchRegistry;
    terrainFeatures: TerrainFeatureRegistry;
  }
): KnownResource | null => {
  const known = resourceOn(tile, terrainFeatures);

  return known !== null &&
    (player === null
      ? known.revealedBy === null
      : isRevealed(known, player, playerResearch))
    ? known
    : null;
};

export default resourceOn;
