import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';
/** Breaking off everything that's agreed with a third player. Nothing stops anything new being agreed with them. */
export declare class StopTradingTerm extends Term {
  private _against;
  constructor(from: Player, to: Player, against: Player);
  against(): Player;
}
export default StopTradingTerm;
