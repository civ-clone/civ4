import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
/** A corporation somebody has founded: where it's run from, and every city it has a branch in. */
export declare class FoundedCorporation extends DataObject {
  private _cities;
  private _headquarters;
  private _name;
  private _turn;
  constructor(name: string, headquarters: City, turn: number);
  cities(): City[];
  has(city: City): boolean;
  /** The city it was founded in, whoever's it is by now, or `null` once that's gone. */
  headquarters(): City | null;
  /** What the tables call it. */
  name(): string;
  turn(): number;
  open(city: City): void;
  close(city: City): void;
  /** `city` is no more. */
  forget(city: City): void;
}
export declare class FoundedCorporationRegistry extends EntityRegistry<FoundedCorporation> {
  constructor();
  called(name: string): FoundedCorporation | null;
  /** Those with a branch in `city`. */
  inCity(city: City): FoundedCorporation[];
}
export declare const foundedCorporations: import('@civ-clone/core-game/Extension').Extension<FoundedCorporationRegistry>;
export default FoundedCorporation;
