import { ApproachKind } from '../Approach';
import Deal from '@civ-clone/core-deal/Deal';
import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';
/** Something a leader may come to a person with: why, and what it would put to them, if there's anything just now. */
export type Errand = {
  why: ApproachKind;
  deal: () => Deal | null;
  /** How often it's thought of, by the table's name for it, if that isn't what it's for. */
  often?: string;
  /** Whether it's for somebody the leader's at war with, who nobody comes to about anything else. */
  atWar?: boolean;
};
/**
 * What `leader` may come to `person` with. Each is thought of in the order its rule was registered, as often as the leader's
 *  own numbers have it, and one at most is put to them in a turn. An add-on adds what else there is to come about.
 */
export declare class Approaching extends Rule<
  [leader: Player, person: Player],
  Errand
> {}
export default Approaching;
