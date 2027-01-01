import { Game } from '@civ-clone/core-game';
import TerrainChanged from '@civ-clone/core-world/Rules/TerrainChanged';
/** A tile given other ground makes something else, and may be a lake or no longer one, which the farms about it drink from. */
export declare const getRules: (game: Game) => TerrainChanged[];
export default getRules;
