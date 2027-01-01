import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import { eras, knownAdvance } from '../advanceTable';

/** The era `playerResearch`'s player is in, by its place among `eras`: the latest they know an advance of. */
export const eraIndex = (playerResearch: PlayerResearch): number =>
  Math.max(
    0,
    ...playerResearch
      .complete()
      .map((advance) => knownAdvance(advance.sourceClass())?.era ?? 0)
  );

/** And what it's called. */
export const eraOf = (playerResearch: PlayerResearch): (typeof eras)[number] =>
  eras[eraIndex(playerResearch)];

export default eraOf;
