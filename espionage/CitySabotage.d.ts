import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import { Game } from '@civ-clone/core-game';
/** What spies have done to a city that it hasn't got over: for how many turns its water is bad, and its people are stirred up. */
export declare class CitySabotage extends DataObject {
  private _city;
  private _poisoned;
  private _stirred;
  constructor(city: City);
  city(): City;
  poisoned(): number;
  stirred(): number;
  poison(turns: number): void;
  stir(turns: number): void;
  /** A turn passes: it's a little better. */
  pass(): void;
  isOver(): boolean;
}
export declare class CitySabotageRegistry extends EntityRegistry<CitySabotage> {
  private _byCity;
  constructor();
  getByCity(city: City): CitySabotage | null;
  /** The same, made the first time it's asked for: only to change, as one made is saved. */
  forCity(city: City): CitySabotage;
}
/** Saved with the game, while there's anything to get over. */
export declare const sabotages: import('@civ-clone/core-game').Extension<CitySabotageRegistry>;
/** How many of `city`'s people are made ill, and how many unhappy, by what spies have done to it. */
export declare const sufferedBy: (
  city: City,
  game: Pick<Game, 'extension'>
) => {
  ill: number;
  unhappy: number;
};
export default CitySabotage;
