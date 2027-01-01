import { Game } from '@civ-clone/core-game';
import Shaped from '@civ-clone/core-world/Rules/Shaped';
/**
 * Once a generator has made the land: what lies over the ground is told from it, its rivers run, and the rest follows
 *  from those. All before start tiles are chosen, which read what a tile makes. A world that was drawn keeps the water it
 *  was given, and has rivers laid only if it has none.
 */
export declare const getRules: ({
  landMasses,
  rng,
  terrainFeatures,
}: Pick<Game, 'landMasses' | 'rng' | 'terrainFeatures'>) => Shaped[];
export default getRules;
