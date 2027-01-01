import { TraitEntry, traits } from '../../tables/traits';
import Player from '@civ-clone/core-player/Player';
import { knownLeader } from '../leaderTable';

const byKey = new Map(traits.map((trait) => [trait.key, trait]));

/** What `player`'s leader is good at. */
export const traitsOf = (player: Player): TraitEntry[] =>
  (knownLeader(player.civilization()?.leader() ?? null)?.traits ?? []).flatMap(
    (key) => byKey.get(key) ?? []
  );

/** What each of them adds of `kind`, by its name. */
export const fromTraits = (
  player: Player,
  amount: (trait: TraitEntry) => number | undefined
): [source: string, amount: number][] =>
  traitsOf(player)
    .map((trait): [string, number] => [trait.key, amount(trait) ?? 0])
    .filter(([, value]) => value !== 0);

/** All of that together. */
export const traitTotal = (
  player: Player,
  amount: (trait: TraitEntry) => number | undefined
): number =>
  fromTraits(player, amount).reduce((total, [, value]) => total + value, 0);

/** Which of `table`, by trait, `player`'s leader has, and how much of it: how much quicker something is to build, say. */
export const byTrait = (
  player: Player,
  table: { [trait: string]: number } | undefined
): [source: string, amount: number][] =>
  table === undefined ? [] : fromTraits(player, ({ key }) => table[key]);
