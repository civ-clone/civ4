import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
/** Who built a building, and in which year: it makes culture only for them, and twice as much once it's old. */
export declare class BuiltBy extends DataObject {
  private _building;
  private _player;
  private _year;
  constructor(building: CityImprovement, player: Player, year: number);
  building(): CityImprovement;
  player(): Player;
  year(): number;
}
export declare class BuiltByRegistry extends EntityRegistry<BuiltBy> {
  private _byBuilding;
  constructor();
  getByBuilding(building: CityImprovement): BuiltBy | null;
  forget(building: CityImprovement): void;
  record(building: CityImprovement, player: Player, year: number): void;
}
export declare const builtBys: import('@civ-clone/core-game/Extension').Extension<BuiltByRegistry>;
export default BuiltBy;
