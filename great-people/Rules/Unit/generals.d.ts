import BattleFought from '@civ-clone/base-unit-action-attack/Rules/BattleFought';
import { Game } from '@civ-clone/core-game';
import GreatPersonThreshold from '@civ-clone/core-great-person/Rules/GreatPersonThreshold';
import Retreated from '@civ-clone/base-unit-action-attack/Rules/Retreated';
/** Great Generals come of what units learn by fighting, each dearer than the last, and the more so every ten of them. */
export declare const getRules: (
  game: Game
) => (BattleFought | GreatPersonThreshold | Retreated)[];
export default getRules;
