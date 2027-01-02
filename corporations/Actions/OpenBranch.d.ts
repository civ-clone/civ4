import Action from '@civ-clone/core-unit/Action';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** An Executive opens a branch of their corporation in the city they're in, for `cost` gold, if all goes well. */
export declare class OpenBranch extends Action {
  static readonly transient: string[];
  private _city;
  private _game;
  constructor(from: Tile, to: Tile, unit: Unit, city: City, game: Game);
  corporation(): string;
  cost(): number;
  forUnit(unit: Unit): Action;
  perform(): void;
}
export default OpenBranch;
