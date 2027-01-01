import Buildable from '@civ-clone/core-city-build/Buildable';
import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import { defineExtension } from '@civ-clone/core-game/Extension';

/**
 * What a city has in hand besides what it's building: production to go in with the next turn's, left over from the last
 *  thing it finished or brought in from cleared woods, and how far it had got with each thing it put aside.
 */
export class CityWorks extends DataObject {
  private _city: City;
  private _idle: boolean = false;
  private _items: (typeof Buildable)[] = [];
  private _progress: number[] = [];
  private _spare: number = 0;

  constructor(city: City) {
    super();

    this._city = city;

    this.addKey('city', 'spare');
  }

  city(): City {
    return this._city;
  }

  /** Whether it has already had a turn with nothing to build since what it was building was taken from it. */
  idle(): boolean {
    return this._idle;
  }

  setIdle(idle: boolean): void {
    this._idle = idle;
  }

  /** Before what the city adds to all its production, which it adds to this too. */
  spare(): number {
    return this._spare;
  }

  addSpare(production: number): void {
    this._spare += production;
  }

  /** Takes all of it, and says how much there was. */
  takeSpare(): number {
    const spare = this._spare;

    this._spare = 0;

    return spare;
  }

  /** How much had gone into `item` when the city last worked on it. */
  begun(item: typeof Buildable): number {
    return this._progress[this._items.indexOf(item)] ?? 0;
  }

  setBegun(item: typeof Buildable, progress: number): void {
    this.forget(item);

    if (progress > 0) {
      this._items.push(item);
      this._progress.push(progress);
    }
  }

  forget(item: typeof Buildable): void {
    const index = this._items.indexOf(item);

    if (index > -1) {
      this._items.splice(index, 1);
      this._progress.splice(index, 1);
    }
  }
}

export class CityWorksRegistry extends EntityRegistry<CityWorks> {
  private _byCity = this.index((works: CityWorks): City => works.city());

  constructor() {
    super(CityWorks);
  }

  getByCity(city: City): CityWorks | null {
    return this._byCity.get(city)[0] ?? null;
  }

  /** The city's, made the first time it's asked for: only to change, as one made is saved. */
  forCity(city: City): CityWorks {
    const existing = this.getByCity(city);

    if (existing !== null) {
      return existing;
    }

    const works = new CityWorks(city);

    this.register(works);

    return works;
  }
}

/** Saved with the game. */
export const cityWorks = defineExtension('civ4-city:works', {
  create: () => new CityWorksRegistry(),
  disposition: 'state',
});

export default CityWorks;
