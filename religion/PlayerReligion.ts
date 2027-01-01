import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
import Player from '@civ-clone/core-player/Player';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** The religion a player has taken up, if any, and for how many turns yet they hold to that. */
export class PlayerReligion extends DataObject {
  private _player: Player;
  private _religion: FoundedReligion | null = null;
  private _settling: number = 0;

  constructor(player: Player) {
    super();

    this._player = player;

    this.addKey('player', 'religion', 'settling');
  }

  player(): Player {
    return this._player;
  }

  religion(): FoundedReligion | null {
    return this._religion;
  }

  settling(): number {
    return this._settling;
  }

  change(religion: FoundedReligion | null, settling: number): void {
    this._religion = religion;
    this._settling = settling;
  }

  /** A turn nearer to being free to change again. */
  settle(): void {
    this._settling = Math.max(0, this._settling - 1);
  }
}

export class PlayerReligionRegistry extends EntityRegistry<PlayerReligion> {
  private _byPlayer = this.index(
    (religion: PlayerReligion): Player => religion.player()
  );

  constructor() {
    super(PlayerReligion);
  }

  getByPlayer(player: Player): PlayerReligion | null {
    return this._byPlayer.get(player)[0] ?? null;
  }

  /** The same, made the first time it's wanted. */
  forPlayer(player: Player): PlayerReligion {
    const existing = this.getByPlayer(player);

    if (existing !== null) {
      return existing;
    }

    const religion = new PlayerReligion(player);

    this.register(religion);

    return religion;
  }
}

/** Saved with the game. Whoever isn't among them has never taken one up. */
export const playerReligions = defineExtension('civ4-religion:players', {
  create: () => new PlayerReligionRegistry(),
  disposition: 'state',
});

export default PlayerReligion;
