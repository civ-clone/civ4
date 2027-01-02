import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import { defineExtension } from '@civ-clone/core-game/Extension';

/**
 * What a player has on another: the espionage points gathered against them, how much of what's made goes to that beside
 *  what goes to others, and the turn until which their spies are watched for.
 */
export class Dossier extends DataObject {
  private _on: Player;
  private _player: Player;
  private _points: number = 0;
  private _watchedUntil: number = 0;
  private _weight: number = 0;

  constructor(player: Player, on: Player) {
    super();

    this._player = player;
    this._on = on;

    this.addKey('on', 'player', 'points', 'watchedUntil', 'weight');
  }

  on(): Player {
    return this._on;
  }

  player(): Player {
    return this._player;
  }

  points(): number {
    return this._points;
  }

  watchedUntil(): number {
    return this._watchedUntil;
  }

  weight(): number {
    return this._weight;
  }

  gain(points: number): void {
    this._points += points;
  }

  spend(points: number): void {
    this._points = Math.max(0, this._points - points);
  }

  watch(until: number): void {
    this._watchedUntil = until;
  }

  weigh(weight: number): void {
    this._weight = Math.max(0, Math.floor(weight));
  }
}

export class DossierRegistry extends EntityRegistry<Dossier> {
  private _byPlayer = this.index(
    (dossier: Dossier): Player => dossier.player()
  );

  constructor() {
    super(Dossier);
  }

  getByPlayer(player: Player): Dossier[] {
    return this._byPlayer.get(player);
  }

  of(player: Player, on: Player): Dossier | null {
    return (
      this.getByPlayer(player).find((dossier) => dossier.on() === on) ?? null
    );
  }

  /** The same, made the first time it's asked for: only to change, as one made is saved. */
  open(player: Player, on: Player): Dossier {
    const existing = this.of(player, on);

    if (existing !== null) {
      return existing;
    }

    const dossier = new Dossier(player, on);

    this.register(dossier);

    return dossier;
  }
}

/** Saved with the game. Whoever has none on another has gathered nothing against them. */
export const dossiers = defineExtension('civ4-espionage:dossiers', {
  create: () => new DossierRegistry(),
  disposition: 'state',
});

export default Dossier;
