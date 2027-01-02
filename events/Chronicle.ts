import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** Which events a player has had, or can't have, or, for nobody in particular, which this game doesn't have at all. */
export class Chronicle extends DataObject {
  private _events: string[] = [];
  private _player: Player | null;

  constructor(player: Player | null, events: string[] = []) {
    super();

    this._events = [...events];
    this._player = player;

    this.addKey('events', 'player');
  }

  events(): string[] {
    return [...this._events];
  }

  player(): Player | null {
    return this._player;
  }

  has(event: string): boolean {
    return this._events.includes(event);
  }

  note(event: string): void {
    if (!this.has(event)) {
      this._events = [...this._events, event];
    }
  }
}

export class ChronicleRegistry extends EntityRegistry<Chronicle> {
  private _byPlayer = this.index((chronicle: Chronicle): Player | null =>
    chronicle.player()
  );

  constructor() {
    super(Chronicle);
  }

  getByPlayer(player: Player | null): Chronicle | null {
    return (
      (player === null
        ? this.entries().find((chronicle) => chronicle.player() === null)
        : this._byPlayer.get(player)[0]) ?? null
    );
  }

  /** The same, made the first time it's asked for: only to change, as one made is saved. */
  forPlayer(player: Player): Chronicle {
    const existing = this.getByPlayer(player);

    if (existing !== null) {
      return existing;
    }

    const chronicle = new Chronicle(player);

    this.register(chronicle);

    return chronicle;
  }
}

/** Saved with the game. */
export const chronicles = defineExtension('civ4-events:chronicles', {
  create: () => new ChronicleRegistry(),
  disposition: 'state',
});

export default Chronicle;
