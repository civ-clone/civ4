import StrategyNote, {
  generateKey,
} from '@civ-clone/core-strategy/StrategyNote';
import { Agreement } from '@civ-clone/core-agreement/Agreement';
import { Game } from '@civ-clone/core-game';

type NotingGame = Pick<Game, 'strategyNotes'>;

/** What an agreement came of: a gift, a trade, or the end of a war. It only knows what's still being given itself. */
export type AgreementKind = 'gift' | 'peace' | 'trade';

const keyFor = (agreement: Agreement): string =>
  generateKey('civ4-diplomacy:agreement-kind', agreement);

/** Kept in a note, so that a save has it. */
export const noteKind = (
  agreement: Agreement,
  kind: AgreementKind,
  { strategyNotes }: NotingGame
): void => strategyNotes.replace(new StrategyNote(keyFor(agreement), kind));

export const forgetKind = (
  agreement: Agreement,
  { strategyNotes }: NotingGame
): void => {
  const note = strategyNotes.getByKey(keyFor(agreement));

  if (note) {
    strategyNotes.unregister(note);
  }
};

/** What `agreement` came of, or nothing of one nobody noted. */
export const kindOf = (
  agreement: Agreement,
  { strategyNotes }: NotingGame
): AgreementKind | null =>
  strategyNotes.getByKey(keyFor(agreement))?.value() ?? null;
