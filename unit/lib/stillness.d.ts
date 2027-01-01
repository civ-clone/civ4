import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
type StillGame = Pick<Game, 'strategyNotes' | 'turn'>;
/** Notes that `unit` has been where it is, doing nothing, since the `turn`th turn began. Kept in a note, so that a save has it. */
export declare const stillSince: (
  unit: Unit,
  turn: number,
  { strategyNotes }: StillGame
) => void;
export declare const forgetStillness: (
  unit: Unit,
  { strategyNotes }: StillGame
) => void;
/** How many turns `unit` has done nothing for, of as many as make any difference to how dug in it is. */
export declare const turnsStill: (
  unit: Unit,
  { strategyNotes, turn }: StillGame
) => number;
export {};
