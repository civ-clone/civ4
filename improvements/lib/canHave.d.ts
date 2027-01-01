import { Game } from '@civ-clone/core-game';
import { KnownImprovement } from '../improvementTable';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import { featureEntry } from '../../world/terrainTable';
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
export declare const growingOn: (
  { terrainFeatures }: Pick<Game, 'terrainFeatures'>,
  tile: Tile
) => ReturnType<typeof featureEntry>;
/**
 * Whether `tile` is somewhere `player` could have the improvement, whatever is there now and whether or not they know
 *  how to make it. A resource it works, that they can see, is enough by itself. Otherwise it has to be a kind of place
 *  the table names, with all else the table asks for.
 */
export declare const canHave: (
  game: Played,
  tile: Tile,
  { improvement, entry }: KnownImprovement,
  player: Player
) => boolean;
export default canHave;
