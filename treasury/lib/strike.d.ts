import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
/** How many turns in the whole game `player` hasn't been able to pay for what they have. Kept in a note, so that a save has it. */
export declare const turnsOnStrike: (
  player: Player,
  { strategyNotes }: Pick<Game, 'strategyNotes'>
) => number;
export declare const setTurnsOnStrike: (
  player: Player,
  turns: number,
  game: Pick<Game, 'strategyNotes'>
) => void;
/** Which of `player`'s units goes when they can't be paid, or `null` if none can. */
export declare const firstToGo: (player: Player, game: Game) => Unit | null;
export default firstToGo;
