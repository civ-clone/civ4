import Player from '@civ-clone/core-player/Player';
import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** Whose culture is in a city's store, for how many turns a city won't yet do as it's told, and the most people it has ever had, which is how hard it is to hold. */
export class CityTemper extends DataObject {
  private _city: City;
  private _culturedBy: Player;
  private _mostPeople: number = 1;
  private _unrest: number = 0;

  constructor(city: City) {
    super();

    this._city = city;
    this._culturedBy = city.player();

    this.addKey('city', 'culturedBy', 'mostPeople', 'unrest');
  }

  city(): City {
    return this._city;
  }

  /** Whose culture its store has: its owner's, but for as long as it takes to change hands. */
  culturedBy(): Player {
    return this._culturedBy;
  }

  setCulturedBy(player: Player): void {
    this._culturedBy = player;
  }

  mostPeople(): number {
    return this._mostPeople;
  }

  /** The turns left until it makes anything again. */
  unrest(): number {
    return this._unrest;
  }

  note(people: number): void {
    this._mostPeople = Math.max(this._mostPeople, people);
  }

  setUnrest(turns: number): void {
    this._unrest = Math.max(0, turns);
  }
}

export class CityTemperRegistry extends EntityRegistry<CityTemper> {
  private _byCity = this.index((temper: CityTemper): City => temper.city());

  constructor() {
    super(CityTemper);
  }

  getByCity(city: City): CityTemper | null {
    return this._byCity.get(city)[0] ?? null;
  }

  /** The city's, made the first time it's asked for: only to change, as one made is saved. */
  forCity(city: City): CityTemper {
    const existing = this.getByCity(city);

    if (existing !== null) {
      return existing;
    }

    const temper = new CityTemper(city);

    this.register(temper);

    return temper;
  }
}

export const cityTempers = defineExtension('civ4-culture:tempers', {
  create: () => new CityTemperRegistry(),
  disposition: 'state',
});

export default CityTemper;
