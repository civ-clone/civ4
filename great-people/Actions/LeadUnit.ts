import Action from '@civ-clone/core-unit/Action';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { lead } from '../lib/lead';

/** A Great General leads a unit that's with them: the one chosen, or else the strongest. */
export class LeadUnit extends Action {
  static readonly transient = ['_game'];

  private _choices: Unit[];
  private _game: Game;

  constructor(from: Tile, to: Tile, unit: Unit, choices: Unit[], game: Game) {
    super(from, to, unit, game.rules);

    this._choices = choices;
    this._game = game;

    this.addKey('choices');
  }

  choices(): Unit[] {
    return this._choices;
  }

  // `Action.forUnit` would put the rules where the choices go.
  forUnit(unit: Unit): Action {
    return new LeadUnit(
      this.from(),
      this.to(),
      unit,
      this._choices,
      this._game
    ) as unknown as Action;
  }

  /** `choice` is one of `choices()`, or its id: anybody else does nothing. */
  perform(choice: Unit | string = this._choices[0]): void {
    const chosen = this._choices.find(
      (each) => each === choice || each.id() === choice
    );

    if (chosen !== undefined) {
      lead(this.unit(), chosen, this._game);
    }
  }
}

export default LeadUnit;
