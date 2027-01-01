import Action from '@civ-clone/core-unit/Action';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** A great person puts up something nobody else can, in the city they're in. Where there's more than one such, it's the one chosen. */
export declare class ConstructBuilding extends Action {
  static readonly transient: string[];
  private _choices;
  private _game;
  constructor(
    from: Tile,
    to: Tile,
    unit: Unit,
    choices: (typeof CityImprovement)[],
    game: Game
  );
  choices(): (typeof CityImprovement)[];
  forUnit(unit: Unit): Action;
  /** `choice` is one of `choices()`, by its type or that type's name: anything else does nothing. */
  perform(choice?: typeof CityImprovement | string): void;
}
export default ConstructBuilding;
