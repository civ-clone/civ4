import { Game } from '@civ-clone/core-game';
import YieldModifier from '@civ-clone/core-city/Rules/YieldModifier';
/**
 * What a city makes of its production instead of building, once what adds to its commerce has been counted: nothing adds
 *  to this. What it had over from before stays over.
 */
export declare const getRules: (game: Game) => YieldModifier[];
export default getRules;
