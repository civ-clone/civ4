import BattleFought from '@civ-clone/base-unit-action-attack/Rules/BattleFought';
import Captured from '@civ-clone/core-city/Rules/Captured';
import Created from '@civ-clone/core-diplomacy/Rules/Interaction/Created';
import DeclaredWar from '@civ-clone/base-diplomacy/Rules/DeclaredWar';
import Defeated from '@civ-clone/core-player/Rules/Defeated';
import { Game } from '@civ-clone/core-game';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Struck from '../../nuclear/Rules/Struck';
export declare const getRules: (
  game: Game
) => (
  | BattleFought
  | Captured
  | Created
  | DeclaredWar
  | Struck
  | Defeated
  | TurnStart
)[];
export default getRules;
