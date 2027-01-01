import { LeaderEntry } from '../tables/leaders';
import Leader from '@civ-clone/core-civilization/Leader';
/** A leader, with what the table says of them, if it's one of its own, and what they're good at. */
export interface KnownLeader {
  leader: typeof Leader;
  entry: LeaderEntry | null;
  traits: string[];
}
/** Every leader of the game's own, in its order. */
export declare const leaderTable: KnownLeader[];
/** What's known of `leader`, or nothing for one the rules haven't been told of. */
export declare const knownLeader: (leader: Leader | null) => KnownLeader | null;
/** Tells the rules of leaders of civilizations from elsewhere, and what they're good at, as the traits' table has it. */
export declare const addLeaders: (
  known: {
    leader: typeof Leader;
    traits: string[];
  }[]
) => void;
export default leaderTable;
