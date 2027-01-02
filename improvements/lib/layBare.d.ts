import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
/** Takes what was made of `tile`, but for its roads, and whatever grew or lay on it. */
export declare const layBare: (tile: Tile, game: Game) => void;
export default layBare;
