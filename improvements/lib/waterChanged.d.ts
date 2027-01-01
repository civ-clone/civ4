import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
/** Has what `tile` makes worked out again, and what every tile does that water may reach by it. */
export declare const waterChanged: (game: Game, tile: Tile) => void;
export default waterChanged;
