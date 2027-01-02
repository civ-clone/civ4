import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';

/** Going to war with a third player, at once. How long for is up to whoever does. */
export class JoinWarTerm extends Term {
  private _against: Player;

  constructor(from: Player, to: Player, against: Player) {
    super(from, to);

    this._against = against;

    this.addKey('against');
  }

  against(): Player {
    return this._against;
  }
}

export default JoinWarTerm;
