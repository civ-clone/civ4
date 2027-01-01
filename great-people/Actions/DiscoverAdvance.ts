import Action from '@civ-clone/core-unit/Action';
import Advance from '@civ-clone/core-science/Advance';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { discover } from '../lib/discover';

/** A great person finds out all they can of the advance that's most in their line. */
export class DiscoverAdvance extends Action {
  static readonly transient = ['_game'];

  private _advance: typeof Advance;
  private _amount: number;
  private _game: Game;

  constructor(
    from: Tile,
    to: Tile,
    unit: Unit,
    advance: typeof Advance,
    amount: number,
    game: Game
  ) {
    super(from, to, unit, game.rules);

    this._advance = advance;
    this._amount = amount;
    this._game = game;

    this.addKey('advance', 'amount');
  }

  advance(): typeof Advance {
    return this._advance;
  }

  /** How much of it that is. */
  amount(): number {
    return this._amount;
  }

  // `Action.forUnit` would put the rules where the advance goes.
  forUnit(unit: Unit): Action {
    return new DiscoverAdvance(
      this.from(),
      this.to(),
      unit,
      this._advance,
      this._amount,
      this._game
    ) as unknown as Action;
  }

  perform(): void {
    discover(this.unit(), this._advance, this._game);
  }
}

export default DiscoverAdvance;
