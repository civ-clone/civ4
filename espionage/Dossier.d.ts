import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
/**
 * What a player has on another: the espionage points gathered against them, how much of what's made goes to that beside
 *  what goes to others, and the turn until which their spies are watched for.
 */
export declare class Dossier extends DataObject {
  private _on;
  private _player;
  private _points;
  private _watchedUntil;
  private _weight;
  constructor(player: Player, on: Player);
  on(): Player;
  player(): Player;
  points(): number;
  watchedUntil(): number;
  weight(): number;
  gain(points: number): void;
  spend(points: number): void;
  watch(until: number): void;
  weigh(weight: number): void;
}
export declare class DossierRegistry extends EntityRegistry<Dossier> {
  private _byPlayer;
  constructor();
  getByPlayer(player: Player): Dossier[];
  of(player: Player, on: Player): Dossier | null;
  /** The same, made the first time it's asked for: only to change, as one made is saved. */
  open(player: Player, on: Player): Dossier;
}
/** Saved with the game. Whoever has none on another has gathered nothing against them. */
export declare const dossiers: import('@civ-clone/core-game/Extension').Extension<DossierRegistry>;
export default Dossier;
