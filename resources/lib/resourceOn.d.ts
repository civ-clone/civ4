import { KnownResource } from '../resourceTable';
import Player from '@civ-clone/core-player/Player';
import { PlayerResearchRegistry } from '@civ-clone/core-science/PlayerResearchRegistry';
import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import Tile from '@civ-clone/core-world/Tile';
/** The resource on `tile`, whoever knows of it. */
export declare const resourceOn: (
  tile: Tile,
  terrainFeatureRegistry: TerrainFeatureRegistry
) => KnownResource | null;
/** Whether `player` has learnt to see `resource`. */
export declare const isRevealed: (
  { revealedBy }: KnownResource,
  player: Player,
  playerResearchRegistry: PlayerResearchRegistry
) => boolean;
/** The resource on `tile` as `player` knows it: nothing where they've yet to learn to see it. Nobody in particular sees only what needs no learning. */
export declare const resourceKnownTo: (
  tile: Tile,
  player: Player | null,
  {
    playerResearch,
    terrainFeatures,
  }: {
    playerResearch: PlayerResearchRegistry;
    terrainFeatures: TerrainFeatureRegistry;
  }
) => KnownResource | null;
export default resourceOn;
