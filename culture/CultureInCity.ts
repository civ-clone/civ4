import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import { defineExtension } from '@civ-clone/core-game/Extension';

/**
 * What somebody other than its owner has of a city: the culture they gathered there, and how often its people have risen
 *  to join them. One is kept for whoever has held it, its owner included. What its owner has gathered is in its store.
 */
export class CultureInCity extends DataObject {
  private _city: City;
  private _culture: number = 0;
  private _player: Player;
  private _revolts: number = 0;
  private _wasTheirs: boolean = false;

  constructor(city: City, player: Player) {
    super();

    this._city = city;
    this._player = player;

    this.addKey('city', 'culture', 'player', 'revolts', 'wasTheirs');
  }

  city(): City {
    return this._city;
  }

  culture(): number {
    return this._culture;
  }

  player(): Player {
    return this._player;
  }

  revolts(): number {
    return this._revolts;
  }

  /** Whether they have ever held it. */
  wasTheirs(): boolean {
    return this._wasTheirs;
  }

  setCulture(culture: number): void {
    this._culture = culture;
  }

  setRevolts(revolts: number): void {
    this._revolts = revolts;
  }

  setWasTheirs(): void {
    this._wasTheirs = true;
  }
}

export class CultureInCityRegistry extends EntityRegistry<CultureInCity> {
  private _byCity = this.index((entry: CultureInCity): City => entry.city());

  constructor() {
    super(CultureInCity);
  }

  getByCity(city: City): CultureInCity[] {
    return this._byCity.get(city);
  }

  of(city: City, player: Player): CultureInCity | null {
    return (
      this.getByCity(city).find((entry) => entry.player() === player) ?? null
    );
  }

  /** What `player` has of `city`, made the first time it's asked for: only to add to, as one made is saved. */
  forPlayer(city: City, player: Player): CultureInCity {
    const existing = this.of(city, player);

    if (existing !== null) {
      return existing;
    }

    const entry = new CultureInCity(city, player);

    this.register(entry);

    return entry;
  }
}

export const cultureInCities = defineExtension('civ4-culture:cities', {
  create: () => new CultureInCityRegistry(),
  disposition: 'state',
});

export default CultureInCity;
