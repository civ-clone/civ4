import Action from '@civ-clone/core-unit/Action';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { infiltrate, infiltrationOf } from '../lib/spies';

/** A Great Spy goes to ground in somebody's city, and is worth a great deal of points against them. */
export class Infiltrate extends Action {
  static readonly transient = ['_game'];

  private _game: Game;

  constructor(from: Tile, to: Tile, unit: Unit, game: Game) {
    super(from, to, unit, game.rules);

    this._game = game;

    this.addKey('points');
  }

  points(): number {
    return infiltrationOf(this.unit(), this._game);
  }

  // `Action.forUnit` would put the rules where the game goes.
  forUnit(unit: Unit): Action {
    return new Infiltrate(
      this.from(),
      this.to(),
      unit,
      this._game
    ) as unknown as Action;
  }

  perform(): void {
    infiltrate(this.unit(), this._game);
  }
}

export default Infiltrate;
