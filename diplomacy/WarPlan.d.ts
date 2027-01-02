import Player from '@civ-clone/core-player/Player';
import RelationRecord from '@civ-clone/core-diplomacy/Records/RelationRecord';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Turn from '@civ-clone/core-turn-based-game/Turn';
/** How far a war is to go: to the end, for what's at hand, or with others already at it. */
export type WarAim = 'total' | 'limited' | 'joined';
/**
 * A war `planner` chose to have with `against`: what it's getting ready for until it's declared, and what it's at from then
 *  on, until there's peace. Nobody keeps one for a war that was brought to them.
 */
export declare class WarPlan extends RelationRecord {
  private _against;
  private _aim;
  private _planner;
  constructor(
    planner: Player,
    against: Player,
    aim: WarAim,
    ...args: (RuleRegistry | Turn)[]
  );
  against(): Player;
  aim(): WarAim;
  planner(): Player;
  /** The turn it was made on. */
  value(): number;
}
export default WarPlan;
