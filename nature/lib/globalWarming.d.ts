import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
/** How many nuclear explosions there have been. Kept as the level of warming, which is saved, and never comes down here. */
export declare const explosions: ({
  pendingEffects,
}: Pick<Game, 'pendingEffects'>) => number;
/** There has been one more. */
export declare const countExplosion: ({
  pendingEffects,
}: Pick<Game, 'pendingEffects'>) => void;
/** How often the world may warm in a turn: by what its cities do to it, for its size, and by every nuclear explosion. */
export declare const timesWarmed: (tiles: number, game: Game) => number;
/** How likely each of them is to come to anything, in percent: the less, the more of `land` has woods on it. */
export declare const chanceOfWarming: (land: Tile[], game: Game) => number;
/** `tile` loses what grows on it, or else turns to desert, and what was made of it goes. Says whether it had any to lose. */
export declare const warmTile: (tile: Tile, game: Game) => boolean;
/** A turn's warming of the world: what has changed is told of all together, as other games tell of theirs. */
export declare const warm: (game: Game) => void;
export default warm;
