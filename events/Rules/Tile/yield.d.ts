import { Game } from '@civ-clone/core-game';
import { Yield as TileYield } from '@civ-clone/core-world/Rules/Yield';
/** What events have a tile make more or less of. */
export declare const getRules: (game: Pick<Game, 'extension'>) => TileYield[];
export default getRules;
