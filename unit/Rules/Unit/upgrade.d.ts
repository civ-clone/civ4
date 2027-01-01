import BuyUpgrade from '@civ-clone/base-unit-action-upgrade/Rules/BuyUpgrade';
import CanUpgradeHere from '@civ-clone/base-unit-action-upgrade/Rules/CanUpgradeHere';
import { Game } from '@civ-clone/core-game';
import { Action } from '@civ-clone/core-unit/Rules/Action';
import UpgradeCost from '@civ-clone/base-unit-action-upgrade/Rules/UpgradeCost';
import UpgradeTarget from '@civ-clone/base-unit-upgrade/lib/Rules/UpgradeTarget';
import Upgraded from '@civ-clone/base-unit-upgrade/lib/Rules/Upgraded';
/**
 * Upgrading a unit for gold, anywhere on its player's own land: to any later type that their nearest city could train,
 *  by what it costs more. It keeps its promotions, but not all it has learnt.
 */
export declare const getRules: (
  game: Game
) => (
  | Action
  | BuyUpgrade
  | CanUpgradeHere
  | UpgradeCost
  | UpgradeTarget
  | Upgraded
)[];
export default getRules;
