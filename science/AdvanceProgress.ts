import Advance from '@civ-clone/core-science/Advance';
import DataObject from '@civ-clone/core-data-object/DataObject';
import EntityRegistry from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import { defineExtension } from '@civ-clone/core-game/Extension';

/**
 * What a player has found out of each advance they aren't at, by its name: what's put aside is there to take up again.
 *  And which they are at, whose own is with their research.
 */
export class AdvanceProgress extends DataObject {
  private _at: string | null = null;
  private _found: { [name: string]: number } = {};
  private _player: Player;

  constructor(player: Player) {
    super();

    this._player = player;

    this.addKey('at', 'found', 'player');
  }

  player(): Player {
    return this._player;
  }

  at(): string | null {
    return this._at;
  }

  setAt(name: string | null): void {
    this._at = name;
  }

  found(): { [name: string]: number } {
    return { ...this._found };
  }

  of(advance: typeof Advance): number {
    return this._found[advance.name] ?? 0;
  }

  set(name: string, amount: number): void {
    const { [name]: _, ...others } = this._found;

    this._found = amount > 0 ? { ...others, [name]: amount } : others;
  }

  /** All there is of `name`, which is somewhere else from now on. */
  take(name: string): number {
    const amount = this._found[name] ?? 0;

    this.set(name, 0);

    return amount;
  }
}

export class AdvanceProgressRegistry extends EntityRegistry<AdvanceProgress> {
  private _byPlayer = this.index(
    (progress: AdvanceProgress): Player => progress.player()
  );

  constructor() {
    super(AdvanceProgress);
  }

  getByPlayer(player: Player): AdvanceProgress | null {
    return this._byPlayer.get(player)[0] ?? null;
  }

  forPlayer(player: Player): AdvanceProgress {
    const existing = this.getByPlayer(player);

    if (existing !== null) {
      return existing;
    }

    const progress = new AdvanceProgress(player);

    this.register(progress);

    return progress;
  }
}

export const advanceProgress = defineExtension('civ4-science:progress', {
  create: () => new AdvanceProgressRegistry(),
  disposition: 'state',
});

export default AdvanceProgress;
