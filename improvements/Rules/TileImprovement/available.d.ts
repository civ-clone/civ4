import { Deriver } from '@civ-clone/core-requirement/RequirementRegistry';
import { Game } from '@civ-clone/core-game';
/**
 * Makes the rule for each of `Requirements`: that `player` can build it on a tile, as they know how, know how to clear
 *  what it takes the place of, and the tile is theirs and somewhere it can be. A Fort may also be on nobody's tile, and
 *  a road on anybody's.
 */
export declare const deriveAvailableRules: (game: Game) => Deriver;
export default deriveAvailableRules;
