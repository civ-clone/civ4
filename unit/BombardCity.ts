import Action from '@civ-clone/core-unit/Action';
import City from '@civ-clone/core-city/City';
import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';

/** What comes of a unit having bombarded a city. */
export class CityBombarded extends Rule<[Unit, City, Action], void> {}

/** Wears down what a city beside the unit does for those who defend it, and hurts none of them. It stays where it is. */
export class BombardCity extends Action {
  private _city: City;

  constructor(
    from: ConstructorParameters<typeof Action>[0],
    to: ConstructorParameters<typeof Action>[1],
    unit: Unit,
    city: City,
    ruleRegistry: ConstructorParameters<typeof Action>[3]
  ) {
    super(from, to, unit, ruleRegistry);

    this._city = city;
  }

  perform(): void {
    this.ruleRegistry().process(CityBombarded, this.unit(), this._city, this);
  }
}

export default BombardCity;
