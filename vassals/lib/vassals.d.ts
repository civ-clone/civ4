import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
type VassalGame = Pick<Game, 'extension'>;
/** Whoever `player` serves, if anybody. */
export declare const masterOf: (
  player: Player,
  game: VassalGame
) => Player | null;
/** Everybody who serves `player`. */
export declare const vassalsOf: (player: Player, game: VassalGame) => Player[];
export declare const isVassal: (player: Player, game: VassalGame) => boolean;
/** Whether `player` serves somebody of their own accord, and so thinks the world of them. */
export declare const servesGladly: (
  player: Player,
  master: Player,
  game: VassalGame
) => boolean;
/** Everybody who goes to war when `player` does: whoever's at the head of it, first, and all who serve them. */
export declare const sideOf: (player: Player, game: VassalGame) => Player[];
/** Whether one of them serves the other, or both the same. */
export declare const areOneSide: (
  player: Player,
  other: Player,
  game: VassalGame
) => boolean;
/** What counts as `player`'s of `amount`, which each has so much of: half of a vassal's own is their master's. */
export declare const sharedWithMaster: (
  player: Player,
  amount: (of: Player) => number,
  game: VassalGame
) => number;
export {};
