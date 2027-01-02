import Action from '@civ-clone/core-unit/Action';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { employerOf, openBranch, openingCost } from '../lib/executives';

/** An Executive opens a branch of their corporation in the city they're in, for `cost` gold, if all goes well. */
export class OpenBranch extends Action {
  static readonly transient = ['_game'];

  private _city: City;
  private _game: Game;

  constructor(from: Tile, to: Tile, unit: Unit, city: City, game: Game) {
    super(from, to, unit, game.rules);

    this._city = city;
    this._game = game;

    this.addKey('corporation', 'cost');
  }

  corporation(): string {
    return employerOf(this.unit())!.key;
  }

  cost(): number {
    return openingCost(
      this.unit().player(),
      this._city,
      employerOf(this.unit())!,
      this._game
    );
  }

  // `Action.forUnit` would put the rules where the city goes.
  forUnit(unit: Unit): Action {
    return new OpenBranch(
      this.from(),
      this.to(),
      unit,
      this._city,
      this._game
    ) as unknown as Action;
  }

  perform(): void {
    openBranch(this.unit(), this._game);
  }
}

export default OpenBranch;
