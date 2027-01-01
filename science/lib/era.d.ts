import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import { eras } from '../advanceTable';
/** The era `playerResearch`'s player is in, by its place among `eras`: the latest they know an advance of. */
export declare const eraIndex: (playerResearch: PlayerResearch) => number;
/** And what it's called. */
export declare const eraOf: (
  playerResearch: PlayerResearch
) => (typeof eras)[number];
export default eraOf;
