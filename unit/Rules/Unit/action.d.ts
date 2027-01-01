import { Action } from '@civ-clone/core-unit/Rules/Action';
import { Game } from '@civ-clone/core-game';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
/** Whether pillaging takes `improvement`. */
export declare const pillageable: (improvement: TileImprovement) => boolean;
export declare const getRules: (game: Game) => Action[];
export default getRules;
