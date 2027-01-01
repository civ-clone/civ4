import Captured from '@civ-clone/core-city/Rules/Captured';
import { Game } from '@civ-clone/core-game';
/**
 * What's left of a city's buildings once it's taken. Each that can outlast it has its own chance to, which a city won
 *  back doesn't put them to; what's for culture never does, and a national wonder only if it's won back. Those left become their new owner's
 *  own versions.
 */
export declare const getRules: (game: Game) => Captured[];
export default getRules;
