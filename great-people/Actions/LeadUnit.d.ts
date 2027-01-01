import Action from '@civ-clone/core-unit/Action';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** A Great General leads a unit that's with them: the one chosen, or else the strongest. */
export declare class LeadUnit extends Action {
  static readonly transient: string[];
  private _choices;
  private _game;
  constructor(from: Tile, to: Tile, unit: Unit, choices: Unit[], game: Game);
  choices(): Unit[];
  forUnit(unit: Unit): Action;
  /** `choice` is one of `choices()`, or its id: anybody else does nothing. */
  perform(choice?: Unit | string): void;
}
export default LeadUnit;
