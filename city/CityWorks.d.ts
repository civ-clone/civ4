import Buildable from '@civ-clone/core-city-build/Buildable';
import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
/**
 * What a city has in hand besides what it's building: production to go in with the next turn's, left over from the last
 *  thing it finished or brought in from cleared woods, and how far it had got with each thing it put aside.
 */
export declare class CityWorks extends DataObject {
  private _city;
  private _idle;
  private _items;
  private _progress;
  private _spare;
  constructor(city: City);
  city(): City;
  /** Whether it has already had a turn with nothing to build since what it was building was taken from it. */
  idle(): boolean;
  setIdle(idle: boolean): void;
  /** Before what the city adds to all its production, which it adds to this too. */
  spare(): number;
  addSpare(production: number): void;
  /** Takes all of it, and says how much there was. */
  takeSpare(): number;
  /** How much had gone into `item` when the city last worked on it. */
  begun(item: typeof Buildable): number;
  setBegun(item: typeof Buildable, progress: number): void;
  forget(item: typeof Buildable): void;
}
export declare class CityWorksRegistry extends EntityRegistry<CityWorks> {
  private _byCity;
  constructor();
  getByCity(city: City): CityWorks | null;
  /** The city's, made the first time it's asked for: only to change, as one made is saved. */
  forCity(city: City): CityWorks;
}
/** Saved with the game. */
export declare const cityWorks: import('@civ-clone/core-game/Extension').Extension<CityWorksRegistry>;
export default CityWorks;
