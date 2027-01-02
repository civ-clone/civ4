import Created from '@civ-clone/core-diplomacy/Rules/Interaction/Created';
import DeclaredWar from '@civ-clone/base-diplomacy/Rules/DeclaredWar';
import Defeated from '@civ-clone/core-player/Rules/Defeated';
import { Game } from '@civ-clone/core-game';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
/** When computer players go to war, and when two of them have had enough of one. How readily is each leader's own. */
export declare const getRules: (
  game: Game
) => (Created | DeclaredWar | Defeated | TurnStart)[];
export default getRules;
