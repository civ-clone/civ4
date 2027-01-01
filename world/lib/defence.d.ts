import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
type DefenceGame = Pick<Game, 'terrainFeatures'>;
/** What `tile`'s woods give whoever defends it, or its ground where nothing grows, in percent. */
export declare const landDefence: (
  tile: Tile,
  { terrainFeatures }: DefenceGame
) => number;
/** What its hill does. */
export declare const hillDefence: (
  tile: Tile,
  { terrainFeatures }: DefenceGame
) => number;
export {};
