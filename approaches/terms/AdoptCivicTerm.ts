import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';

/** Taking up a civic, for somebody else's sake: by the tables' name for it. */
export class AdoptCivicTerm extends Term {
  private _civic: string;

  constructor(from: Player, to: Player, civic: string) {
    super(from, to);

    this._civic = civic;

    this.addKey('civic');
  }

  civic(): string {
    return this._civic;
  }
}

export default AdoptCivicTerm;
