import { LeaderEntry } from '../../tables/leaders';
import Player from '@civ-clone/core-player/Player';
/** Who leads a civilization the tables don't have, and so has no numbers: the middle of them all, or what most have. */
export declare const usualLeader: LeaderEntry;
/** The numbers `player`'s leader feels and decides by. */
export declare const temperOf: (player: Player) => LeaderEntry;
export default temperOf;
