import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';

/** Breaking off everything that's agreed with a third player. Nothing stops anything new being agreed with them. */
export class StopTradingTerm extends Term {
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

export default StopTradingTerm;
