import { TraitEntry } from '../../tables/traits';
import Player from '@civ-clone/core-player/Player';
/** What `player`'s leader is good at. */
export declare const traitsOf: (player: Player) => TraitEntry[];
/** What each of them adds of `kind`, by its name. */
export declare const fromTraits: (
  player: Player,
  amount: (trait: TraitEntry) => number | undefined
) => [source: string, amount: number][];
/** All of that together. */
export declare const traitTotal: (
  player: Player,
  amount: (trait: TraitEntry) => number | undefined
) => number;
/** Which of `table`, by trait, `player`'s leader has, and how much of it: how much quicker something is to build, say. */
export declare const byTrait: (
  player: Player,
  table:
    | {
        [trait: string]: number;
      }
    | undefined
) => [source: string, amount: number][];
