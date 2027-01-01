import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
/**
 * What somebody other than its owner has of a city: the culture they gathered there, and how often its people have risen
 *  to join them. One is kept for whoever has held it, its owner included. What its owner has gathered is in its store.
 */
export declare class CultureInCity extends DataObject {
  private _city;
  private _culture;
  private _player;
  private _revolts;
  private _wasTheirs;
  constructor(city: City, player: Player);
  city(): City;
  culture(): number;
  player(): Player;
  revolts(): number;
  /** Whether they have ever held it. */
  wasTheirs(): boolean;
  setCulture(culture: number): void;
  setRevolts(revolts: number): void;
  setWasTheirs(): void;
}
export declare class CultureInCityRegistry extends EntityRegistry<CultureInCity> {
  private _byCity;
  constructor();
  getByCity(city: City): CultureInCity[];
  of(city: City, player: Player): CultureInCity | null;
  /** What `player` has of `city`, made the first time it's asked for: only to add to, as one made is saved. */
  forPlayer(city: City, player: Player): CultureInCity;
}
export declare const cultureInCities: import('@civ-clone/core-game/Extension').Extension<CultureInCityRegistry>;
export default CultureInCity;
