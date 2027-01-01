import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
/** Has what each of `tiles` makes worked out again, and what every tile does that water may reach by them. */
export declare const waterChanged: (game: Game, ...tiles: Tile[]) => void;
export default waterChanged;
