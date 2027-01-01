import { Game } from '@civ-clone/core-game';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
/** Before the cities grow and build, and after what research costs is worked out (`civ4-science`'s own turn start). */
export declare const getRules: (game: Game) => TurnStart[];
export default getRules;
