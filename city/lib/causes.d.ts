import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/** Something good for a city, or bad for it where it's below nothing, and by how much. */
export type Cause = [amount: number, source: string];
export declare const added: (causes: Cause[]) => number;
/** What `player` has of `kind` in every city for what they've learnt, as often as they have: there's always more of the last. */
export declare const learnt: (
  player: Player,
  kind: 'happiness' | 'health',
  { playerResearch }: Pick<Game, 'playerResearch'>
) => Cause[];
