import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** How far something that grows when it's worked, a Cottage say, has come towards what it grows into. */
export class Growth extends DataObject {
  private _improvement: TileImprovement;
  private _value: number = 0;

  constructor(improvement: TileImprovement) {
    super();

    this._improvement = improvement;

    this.addKey('improvement', 'value');
  }

  improvement(): TileImprovement {
    return this._improvement;
  }

  value(): number {
    return this._value;
  }

  add(value: number): void {
    this._value += value;
  }
}

export class GrowthRegistry extends EntityRegistry<Growth> {
  private _byImprovement = this.index(
    (growth: Growth): TileImprovement => growth.improvement()
  );

  constructor() {
    super(Growth);
  }

  /** How far `improvement` has come: nowhere, until it's been worked. */
  valueOf(improvement: TileImprovement): number {
    return this._byImprovement.get(improvement)[0]?.value() ?? 0;
  }

  add(improvement: TileImprovement, value: number): number {
    let [growth] = this._byImprovement.get(improvement);

    if (growth === undefined) {
      growth = new Growth(improvement);
      this.register(growth);
    }

    growth.add(value);

    return growth.value();
  }

  forget(improvement: TileImprovement): void {
    this.unregister(...this._byImprovement.get(improvement));
  }
}

export const growths = defineExtension('civ4-improvements:growth', {
  create: () => new GrowthRegistry(),
  disposition: 'state',
});

export default Growth;
