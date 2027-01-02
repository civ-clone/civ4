import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** A corporation somebody has founded: where it's run from, and every city it has a branch in. */
export class FoundedCorporation extends DataObject {
  private _cities: City[];
  private _headquarters: City | null;
  private _name: string;
  private _turn: number;

  constructor(name: string, headquarters: City, turn: number) {
    super();

    this._cities = [];
    this._headquarters = headquarters;
    this._name = name;
    this._turn = turn;

    this.addKey('cities', 'headquarters', 'name', 'turn');
  }

  cities(): City[] {
    return [...this._cities];
  }

  has(city: City): boolean {
    return this._cities.includes(city);
  }

  /** The city it was founded in, whoever's it is by now, or `null` once that's gone. */
  headquarters(): City | null {
    return this._headquarters;
  }

  /** What the tables call it. */
  name(): string {
    return this._name;
  }

  turn(): number {
    return this._turn;
  }

  open(city: City): void {
    if (!this.has(city)) {
      this._cities.push(city);
    }
  }

  close(city: City): void {
    this._cities = this._cities.filter((other) => other !== city);
  }

  /** `city` is no more. */
  forget(city: City): void {
    this.close(city);

    if (this._headquarters === city) {
      this._headquarters = null;
    }
  }
}

export class FoundedCorporationRegistry extends EntityRegistry<FoundedCorporation> {
  constructor() {
    super(FoundedCorporation);
  }

  called(name: string): FoundedCorporation | null {
    return this.entries().find((founded) => founded.name() === name) ?? null;
  }

  /** Those with a branch in `city`. */
  inCity(city: City): FoundedCorporation[] {
    return this.length === 0 ? [] : this.filter((founded) => founded.has(city));
  }
}

export const foundedCorporations = defineExtension(
  'civ4-corporations:founded',
  {
    create: () => new FoundedCorporationRegistry(),
    disposition: 'state',
  }
);

export default FoundedCorporation;
