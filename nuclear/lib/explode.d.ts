import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
/**
 * A nuclear explosion over `tile`, which `by` answers for, or nobody, reaching `range` about it. Land is poisoned by halves,
 *  soldiers are hurt or lost, and anybody else is lost or comes through it. Cities lose people and buildings, though never
 *  the last of their people.
 */
export declare const explode: (
  tile: Tile,
  range: number,
  by: Player | null,
  game: Game
) => void;
export default explode;
