import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
type TiringGame = Pick<Game, 'extension' | 'interactions'>;
/**
 * Something has happened on `tile` that tires `player`'s people of war with `rival`: the more so the further from home it
 *  is. Nobody minds fighting in their own country, and nobody tires of fighting barbarians.
 */
export declare const tire: (
  player: Player,
  rival: Player,
  tile: Tile,
  points: number,
  game: TiringGame
) => void;
/** The same of something they mind as much wherever it happened. */
export declare const tireAnywhere: (
  player: Player,
  rival: Player,
  points: number,
  game: Pick<Game, 'extension'>
) => void;
export default tire;
