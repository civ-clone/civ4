import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** Where an event happened, and whom and what it's about: each only where there is one. */
export interface Scene {
  /** A class of building, and the key of a religion, as the tables have them. */
  building: string | null;
  city: City | null;
  other: Player | null;
  otherCity: City | null;
  religion: string | null;
  tile: Tile | null;
  unit: Unit | null;
}
/** An event that has happened to a player, who has yet to say what's to be done about it. */
export declare class Happening extends DataObject {
  private _building;
  private _city;
  private _event;
  private _other;
  private _otherCity;
  private _player;
  private _religion;
  private _tile;
  private _turn;
  private _unit;
  constructor(event: string, player: Player, turn: number, scene: Scene);
  building(): string | null;
  city(): City | null;
  event(): string;
  other(): Player | null;
  otherCity(): City | null;
  player(): Player;
  religion(): string | null;
  tile(): Tile | null;
  turn(): number;
  unit(): Unit | null;
}
export declare class HappeningRegistry extends EntityRegistry<Happening> {
  private _byPlayer;
  constructor();
  getByPlayer(player: Player): Happening[];
}
/** Saved with the game, until it's settled. */
export declare const happenings: import('@civ-clone/core-game/Extension').Extension<HappeningRegistry>;
export default Happening;
