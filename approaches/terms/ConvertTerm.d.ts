import { FoundedReligion } from '@civ-clone/core-religion/FoundedReligion';
import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';
/** Taking up a religion as the state's, for somebody else's sake. */
export declare class ConvertTerm extends Term {
  private _religion;
  constructor(from: Player, to: Player, religion: FoundedReligion);
  religion(): FoundedReligion;
}
export default ConvertTerm;
