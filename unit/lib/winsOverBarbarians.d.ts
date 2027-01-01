import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
type NotesGame = Pick<Game, 'strategyNotes'>;
/** How many battles with barbarians `player` has won: the first few are made easy. */
export declare const winsOverBarbarians: (
  player: Player,
  { strategyNotes }: NotesGame
) => number;
export declare const wonOverBarbarians: (
  player: Player,
  game: NotesGame
) => void;
export {};
