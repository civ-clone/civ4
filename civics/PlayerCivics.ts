import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import { defineExtension } from '@civ-clone/core-game/Extension';

/**
 * How a player governs: the civics they've chosen, by the tables' names for them, one of each kind. And for how many
 *  turns yet there's Anarchy, and how many until they can change them again.
 */
export class PlayerCivics extends DataObject {
  private _anarchy: number = 0;
  private _civics: string[];
  private _player: Player;
  private _settling: number = 0;

  constructor(player: Player, civics: string[]) {
    super();

    this._player = player;
    this._civics = civics;

    this.addKey('anarchy', 'civics', 'player', 'settling');
  }

  player(): Player {
    return this._player;
  }

  civics(): string[] {
    return this._civics;
  }

  anarchy(): number {
    return this._anarchy;
  }

  settling(): number {
    return this._settling;
  }

  /** Takes up `civics`, after `anarchy` turns of it, and holds to them for `settling` turns. */
  change(civics: string[], anarchy: number, settling: number): void {
    this._civics = [...civics];
    this._anarchy = anarchy;
    this._settling = settling;
  }

  /** Has to make do with `civics`, and is no less free to change them than before. */
  fallBackOn(civics: string[]): void {
    this._civics = [...civics];
  }

  /** More of it, for something else that's changed. */
  addAnarchy(turns: number): void {
    this._anarchy += turns;
  }

  /** There's no more of it. Says whether there was any. */
  endAnarchy(): boolean {
    const was = this._anarchy > 0;

    this._anarchy = 0;

    return was;
  }

  /** A turn nearer to being free to change again. */
  settle(): void {
    this._settling = Math.max(0, this._settling - 1);
  }

  /** A turn of Anarchy is over: says whether that was the last. */
  endTurnOfAnarchy(): boolean {
    if (this._anarchy === 0) {
      return false;
    }

    this._anarchy--;

    return this._anarchy === 0;
  }
}

export class PlayerCivicsRegistry extends EntityRegistry<PlayerCivics> {
  private _byPlayer = this.index(
    (civics: PlayerCivics): Player => civics.player()
  );

  constructor() {
    super(PlayerCivics);
  }

  getByPlayer(player: Player): PlayerCivics | null {
    return this._byPlayer.get(player)[0] ?? null;
  }

  /** The same, beginning with `civics` the first time it's wanted. */
  forPlayer(player: Player, civics: string[]): PlayerCivics {
    const existing = this.getByPlayer(player);

    if (existing !== null) {
      return existing;
    }

    const own = new PlayerCivics(player, civics);

    this.register(own);

    return own;
  }
}

/** Saved with the game. Whoever isn't among them hasn't changed anything yet. */
export const playerCivics = defineExtension('civ4-civics:players', {
  create: () => new PlayerCivicsRegistry(),
  disposition: 'state',
});

export default PlayerCivics;
