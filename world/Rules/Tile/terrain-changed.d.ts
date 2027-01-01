import { Game } from '@civ-clone/core-game';
import TerrainChanged from '@civ-clone/core-world/Rules/TerrainChanged';
/** A tile given other ground keeps what's over it, its rivers among it, and its yields are worked out again. */
export declare const getRules: (
  game: Pick<Game, 'players' | 'terrainFeatures'>
) => TerrainChanged[];
export default getRules;
