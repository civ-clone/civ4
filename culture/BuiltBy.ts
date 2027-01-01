import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** Who built a building, and in which year: it makes culture only for them, and twice as much once it's old. */
export class BuiltBy extends DataObject {
  private _building: CityImprovement;
  private _player: Player;
  private _year: number;

  constructor(building: CityImprovement, player: Player, year: number) {
    super();

    this._building = building;
    this._player = player;
    this._year = year;

    this.addKey('building', 'player', 'year');
  }

  building(): CityImprovement {
    return this._building;
  }

  player(): Player {
    return this._player;
  }

  year(): number {
    return this._year;
  }
}

export class BuiltByRegistry extends EntityRegistry<BuiltBy> {
  private _byBuilding = this.index(
    (built: BuiltBy): CityImprovement => built.building()
  );

  constructor() {
    super(BuiltBy);
  }

  getByBuilding(building: CityImprovement): BuiltBy | null {
    return this._byBuilding.get(building)[0] ?? null;
  }

  forget(building: CityImprovement): void {
    this.unregister(...this._byBuilding.get(building).slice());
  }

  record(building: CityImprovement, player: Player, year: number): void {
    this.forget(building);
    this.register(new BuiltBy(building, player, year));
  }
}

export const builtBys = defineExtension('civ4-culture:built-by', {
  create: () => new BuiltByRegistry(),
  disposition: 'state',
});

export default BuiltBy;
