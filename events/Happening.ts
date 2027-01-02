import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { defineExtension } from '@civ-clone/core-game/Extension';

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
export class Happening extends DataObject {
  private _building: string | null;
  private _city: City | null;
  private _event: string;
  private _other: Player | null;
  private _otherCity: City | null;
  private _player: Player;
  private _religion: string | null;
  private _tile: Tile | null;
  private _turn: number;
  private _unit: Unit | null;

  constructor(event: string, player: Player, turn: number, scene: Scene) {
    super();

    this._building = scene.building;
    this._city = scene.city;
    this._event = event;
    this._other = scene.other;
    this._otherCity = scene.otherCity;
    this._player = player;
    this._religion = scene.religion;
    this._tile = scene.tile;
    this._turn = turn;
    this._unit = scene.unit;

    this.addKey(
      'building',
      'city',
      'event',
      'other',
      'otherCity',
      'player',
      'religion',
      'tile',
      'turn',
      'unit'
    );
  }

  building(): string | null {
    return this._building;
  }

  city(): City | null {
    return this._city;
  }

  event(): string {
    return this._event;
  }

  other(): Player | null {
    return this._other;
  }

  otherCity(): City | null {
    return this._otherCity;
  }

  player(): Player {
    return this._player;
  }

  religion(): string | null {
    return this._religion;
  }

  tile(): Tile | null {
    return this._tile;
  }

  turn(): number {
    return this._turn;
  }

  unit(): Unit | null {
    return this._unit;
  }
}

export class HappeningRegistry extends EntityRegistry<Happening> {
  private _byPlayer = this.index(
    (happening: Happening): Player => happening.player()
  );

  constructor() {
    super(Happening);
  }

  getByPlayer(player: Player): Happening[] {
    return this._byPlayer.get(player);
  }
}

/** Saved with the game, until it's settled. */
export const happenings = defineExtension('civ4-events:happenings', {
  create: () => new HappeningRegistry(),
  disposition: 'state',
});

export default Happening;
