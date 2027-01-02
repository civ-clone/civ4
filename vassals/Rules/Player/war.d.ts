import DeclaredWar from '@civ-clone/base-diplomacy/Rules/DeclaredWar';
import Defeated from '@civ-clone/core-player/Rules/Defeated';
import { Game } from '@civ-clone/core-game';
import MayEnterLand from '@civ-clone/base-diplomacy/Rules/MayEnterLand';
import TermCarriedOut from '@civ-clone/core-deal/Rules/TermCarriedOut';
import TermValid from '@civ-clone/core-deal/Rules/TermValid';
/** Whoever serves somebody has the wars they have, and no others, for as long as they do. */
export declare const getRules: (
  game: Game
) => (DeclaredWar | Defeated | MayEnterLand | TermCarriedOut | TermValid)[];
export default getRules;
