import Action from '@civ-clone/core-unit/Action';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { construct } from '../lib/construct';

/** A great person puts up something nobody else can, in the city they're in. Where there's more than one such, it's the one chosen. */
export class ConstructBuilding extends Action {
  static readonly transient = ['_game'];

  private _choices: (typeof CityImprovement)[];
  private _game: Game;

  constructor(
    from: Tile,
    to: Tile,
    unit: Unit,
    choices: (typeof CityImprovement)[],
    game: Game
  ) {
    super(from, to, unit, game.rules);

    this._choices = choices;
    this._game = game;

    this.addKey('choices');
  }

  choices(): (typeof CityImprovement)[] {
    return this._choices;
  }

  // `Action.forUnit` would put the rules where the choices go.
  forUnit(unit: Unit): Action {
    return new ConstructBuilding(
      this.from(),
      this.to(),
      unit,
      this._choices,
      this._game
    ) as unknown as Action;
  }

  /** `choice` is one of `choices()`, by its type or that type's name: anything else does nothing. */
  perform(choice: typeof CityImprovement | string = this._choices[0]): void {
    const chosen = this._choices.find(
      (each) => each === choice || each.name === choice
    );

    if (chosen !== undefined) {
      construct(this.unit(), chosen, this._game);
    }
  }
}

export default ConstructBuilding;
