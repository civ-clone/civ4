import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import { Game } from '@civ-clone/core-game';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** What spies have done to a city that it hasn't got over: for how many turns its water is bad, and its people are stirred up. */
export class CitySabotage extends DataObject {
  private _city: City;
  private _poisoned: number = 0;
  private _stirred: number = 0;

  constructor(city: City) {
    super();

    this._city = city;

    this.addKey('city', 'poisoned', 'stirred');
  }

  city(): City {
    return this._city;
  }

  poisoned(): number {
    return this._poisoned;
  }

  stirred(): number {
    return this._stirred;
  }

  poison(turns: number): void {
    this._poisoned += turns;
  }

  stir(turns: number): void {
    this._stirred += turns;
  }

  /** A turn passes: it's a little better. */
  pass(): void {
    this._poisoned = Math.max(0, this._poisoned - 1);
    this._stirred = Math.max(0, this._stirred - 1);
  }

  isOver(): boolean {
    return this._poisoned === 0 && this._stirred === 0;
  }
}

export class CitySabotageRegistry extends EntityRegistry<CitySabotage> {
  private _byCity = this.index(
    (sabotage: CitySabotage): City => sabotage.city()
  );

  constructor() {
    super(CitySabotage);
  }

  getByCity(city: City): CitySabotage | null {
    return this._byCity.get(city)[0] ?? null;
  }

  /** The same, made the first time it's asked for: only to change, as one made is saved. */
  forCity(city: City): CitySabotage {
    const existing = this.getByCity(city);

    if (existing !== null) {
      return existing;
    }

    const sabotage = new CitySabotage(city);

    this.register(sabotage);

    return sabotage;
  }
}

/** Saved with the game, while there's anything to get over. */
export const sabotages = defineExtension('civ4-espionage:sabotages', {
  create: () => new CitySabotageRegistry(),
  disposition: 'state',
});

/** How many of `city`'s people are made ill, and how many unhappy, by what spies have done to it. */
export const sufferedBy = (
  city: City,
  game: Pick<Game, 'extension'>
): { ill: number; unhappy: number } => {
  const sabotage = game.extension(sabotages).getByCity(city);

  return { ill: sabotage?.poisoned() ?? 0, unhappy: sabotage?.stirred() ?? 0 };
};

export default CitySabotage;
