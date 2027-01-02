import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** All the espionage points a player has ever made, which spies go by on both sides, and what this turn's cities have made. */
export class SpyNetwork extends DataObject {
  private _ever: number = 0;
  private _made: number = 0;
  private _player: Player;

  constructor(player: Player) {
    super();

    this._player = player;

    this.addKey('ever', 'made', 'player');
  }

  ever(): number {
    return this._ever;
  }

  made(): number {
    return this._made;
  }

  player(): Player {
    return this._player;
  }

  add(points: number): void {
    this._ever += points;
  }

  make(points: number): void {
    this._made += points;
  }

  /** What's been made since this was last asked, in whole points: what's left over is kept for the next turn. */
  take(): number {
    // To a hundredth, as a share of commerce is.
    const whole = Math.floor(Math.round(this._made * 100) / 100);

    this._made = Math.max(0, this._made - whole);

    return whole;
  }
}

export class SpyNetworkRegistry extends EntityRegistry<SpyNetwork> {
  private _byPlayer = this.index(
    (network: SpyNetwork): Player => network.player()
  );

  constructor() {
    super(SpyNetwork);
  }

  getByPlayer(player: Player): SpyNetwork | null {
    return this._byPlayer.get(player)[0] ?? null;
  }

  /** The same, made the first time it's asked for: only to change, as one made is saved. */
  forPlayer(player: Player): SpyNetwork {
    const existing = this.getByPlayer(player);

    if (existing !== null) {
      return existing;
    }

    const network = new SpyNetwork(player);

    this.register(network);

    return network;
  }
}

/** Saved with the game. */
export const spyNetworks = defineExtension('civ4-espionage:networks', {
  create: () => new SpyNetworkRegistry(),
  disposition: 'state',
});

export default SpyNetwork;
