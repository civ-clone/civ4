import { Amounts } from '../../../world/Rules/Tile/yield';
import { KnownImprovement } from '../../improvementTable';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import { Yield as TileYield } from '@civ-clone/core-world/Rules/Yield';
/** What the improvement adds to `tile` for `player`: its own, and for a river, water, a road, what they know and a resource that they can see. */
export declare const improvementAdds: (
  game: Game,
  tile: Tile,
  { entry }: KnownImprovement,
  player: Player | null
) => Amounts;
export declare const getRules: (game: Game) => TileYield[];
export default getRules;
