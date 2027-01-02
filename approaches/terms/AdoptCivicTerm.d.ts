import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';
/** Taking up a civic, for somebody else's sake: by the tables' name for it. */
export declare class AdoptCivicTerm extends Term {
  private _civic;
  constructor(from: Player, to: Player, civic: string);
  civic(): string;
}
export default AdoptCivicTerm;
