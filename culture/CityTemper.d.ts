import Player from '@civ-clone/core-player/Player';
import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
/**
 * Whose culture is in a city's store, for how many turns a city won't yet do as it's told, the most people it has ever had,
 *  which is how hard it is to hold, and how far its defences are worn down.
 */
export declare class CityTemper extends DataObject {
  private _battered;
  private _city;
  private _culturedBy;
  private _mostPeople;
  private _shelled;
  private _unrest;
  constructor(city: City);
  /** How much of what the city itself does for whoever defends it is gone, in percent. */
  battered(): number;
  /** Whether it has been since its last turn, and so has had no chance to mend. */
  shelled(): boolean;
  batter(percent: number): void;
  /** A turn passes: it mends by `percent`, unless it's still being shelled. */
  mend(percent: number): void;
  city(): City;
  /** Whose culture its store has: its owner's, but for as long as it takes to change hands. */
  culturedBy(): Player;
  setCulturedBy(player: Player): void;
  mostPeople(): number;
  /** The turns left until it makes anything again. */
  unrest(): number;
  note(people: number): void;
  setUnrest(turns: number): void;
}
export declare class CityTemperRegistry extends EntityRegistry<CityTemper> {
  private _byCity;
  constructor();
  getByCity(city: City): CityTemper | null;
  /** The city's, made the first time it's asked for: only to change, as one made is saved. */
  forCity(city: City): CityTemper;
}
export declare const cityTempers: import('@civ-clone/core-game/Extension').Extension<CityTemperRegistry>;
export default CityTemper;
