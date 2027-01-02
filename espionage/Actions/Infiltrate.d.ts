import Action from '@civ-clone/core-unit/Action';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** A Great Spy goes to ground in somebody's city, and is worth a great deal of points against them. */
export declare class Infiltrate extends Action {
  static readonly transient: string[];
  private _game;
  constructor(from: Tile, to: Tile, unit: Unit, game: Game);
  points(): number;
  forUnit(unit: Unit): Action;
  perform(): void;
}
export default Infiltrate;
