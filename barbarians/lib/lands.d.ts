import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
/** A stretch of land or of water, all of which can be got to from any of it. */
export interface Stretch {
  isWater: boolean;
  tiles: ReadonlySet<Tile>;
}
/** Every stretch of land and water there is, which stay as they are once a world's made. */
export declare const stretchesOf: (
  world: World,
  { landMasses }: Pick<Game, 'landMasses'>
) => Stretch[];
export default stretchesOf;
