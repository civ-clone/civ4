import StrategyNote, {
  generateKey,
} from '@civ-clone/core-strategy/StrategyNote';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
import { defines } from '../../tables/defines';

type StillGame = Pick<Game, 'strategyNotes' | 'turn'>;

const keyFor = (unit: Unit): string =>
  generateKey('civ4-unit:still-since', unit);

/** Notes that `unit` has been where it is, doing nothing, since the `turn`th turn began. Kept in a note, so that a save has it. */
export const stillSince = (
  unit: Unit,
  turn: number,
  { strategyNotes }: StillGame
): void => strategyNotes.replace(new StrategyNote(keyFor(unit), turn));

export const forgetStillness = (
  unit: Unit,
  { strategyNotes }: StillGame
): void => {
  const note = strategyNotes.getByKey(keyFor(unit));

  if (note) {
    strategyNotes.unregister(note);
  }
};

/** How many turns `unit` has done nothing for, of as many as make any difference to how dug in it is. */
export const turnsStill = (
  unit: Unit,
  { strategyNotes, turn }: StillGame
): number =>
  Math.min(
    defines.MAX_FORTIFY_TURNS,
    Math.max(
      0,
      turn.value() -
        (strategyNotes.getByKey<number>(keyFor(unit))?.value() ?? turn.value())
    )
  );
