import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
/** What `learnt` in a battle at `tile` is worth towards `player`'s next Great General: more for some leaders, and twice as much on
 *  their own land, or more by a wonder. */
export declare const generalPoints: (
  player: Player,
  learnt: number,
  tile: Tile,
  game: Game
) => number;
/** Where `player`'s next Great General is born: by chance, but likelier the more people a city has, and the more it makes. */
export declare const birthplaceFor: (player: Player, game: Game) => City | null;
/** `player` has learnt that much from a battle against somebody of `against`'s at `tile`, of which Great Generals come. */
export declare const learnOfBattle: (
  player: Player,
  against: Player,
  learnt: number,
  tile: Tile,
  game: Game
) => void;
