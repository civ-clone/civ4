import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';
/** Going to war with a third player, at once. How long for is up to whoever does. */
export declare class JoinWarTerm extends Term {
  private _against;
  constructor(from: Player, to: Player, against: Player);
  against(): Player;
}
export default JoinWarTerm;
