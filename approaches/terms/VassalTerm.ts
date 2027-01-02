import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';

/** Serving somebody from now on: having given in to them, if the two are at war. */
export class VassalTerm extends Term {
  private _surrendering: boolean;

  constructor(from: Player, to: Player, surrendering: boolean) {
    super(from, to);

    this._surrendering = surrendering;
    this.addKey('surrendering');
  }

  /** Whether it's to end a war. */
  surrendering(): boolean {
    return this._surrendering;
  }
}

export default VassalTerm;
