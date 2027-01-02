import { FoundedReligion } from '@civ-clone/core-religion/FoundedReligion';
import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';

/** Taking up a religion as the state's, for somebody else's sake. */
export class ConvertTerm extends Term {
  private _religion: FoundedReligion;

  constructor(from: Player, to: Player, religion: FoundedReligion) {
    super(from, to);

    this._religion = religion;

    this.addKey('religion');
  }

  religion(): FoundedReligion {
    return this._religion;
  }
}

export default ConvertTerm;
