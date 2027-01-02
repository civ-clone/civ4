import { Agreement } from '@civ-clone/core-agreement/Agreement';
import { Game } from '@civ-clone/core-game';
type NotingGame = Pick<Game, 'strategyNotes'>;
/** What an agreement came of: a gift, a trade, or the end of a war. It only knows what's still being given itself. */
export type AgreementKind = 'gift' | 'peace' | 'trade';
/** Kept in a note, so that a save has it. */
export declare const noteKind: (
  agreement: Agreement,
  kind: AgreementKind,
  { strategyNotes }: NotingGame
) => void;
export declare const forgetKind: (
  agreement: Agreement,
  { strategyNotes }: NotingGame
) => void;
/** What `agreement` came of, or nothing of one nobody noted. */
export declare const kindOf: (
  agreement: Agreement,
  { strategyNotes }: NotingGame
) => AgreementKind | null;
export {};
