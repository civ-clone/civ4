import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
/** Which events a player has had, or can't have, or, for nobody in particular, which this game doesn't have at all. */
export declare class Chronicle extends DataObject {
  private _events;
  private _player;
  constructor(player: Player | null, events?: string[]);
  events(): string[];
  player(): Player | null;
  has(event: string): boolean;
  note(event: string): void;
}
export declare class ChronicleRegistry extends EntityRegistry<Chronicle> {
  private _byPlayer;
  constructor();
  getByPlayer(player: Player | null): Chronicle | null;
  /** The same, made the first time it's asked for: only to change, as one made is saved. */
  forPlayer(player: Player): Chronicle;
}
/** Saved with the game. */
export declare const chronicles: import('@civ-clone/core-game/Extension').Extension<ChronicleRegistry>;
export default Chronicle;
