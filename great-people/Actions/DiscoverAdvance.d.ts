import Action from '@civ-clone/core-unit/Action';
import Advance from '@civ-clone/core-science/Advance';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** A great person finds out all they can of the advance that's most in their line. */
export declare class DiscoverAdvance extends Action {
  static readonly transient: string[];
  private _advance;
  private _amount;
  private _game;
  constructor(
    from: Tile,
    to: Tile,
    unit: Unit,
    advance: typeof Advance,
    amount: number,
    game: Game
  );
  advance(): typeof Advance;
  /** How much of it that is. */
  amount(): number;
  forUnit(unit: Unit): Action;
  perform(): void;
}
export default DiscoverAdvance;
