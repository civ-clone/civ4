import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';
/** Serving somebody from now on: having given in to them, if the two are at war. */
export declare class VassalTerm extends Term {
  private _surrendering;
  constructor(from: Player, to: Player, surrendering: boolean);
  /** Whether it's to end a war. */
  surrendering(): boolean;
}
export default VassalTerm;
