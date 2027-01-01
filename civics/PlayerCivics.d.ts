import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
/**
 * How a player governs: the civics they've chosen, by the tables' names for them, one of each kind. And for how many
 *  turns yet there's Anarchy, and how many until they can change them again.
 */
export declare class PlayerCivics extends DataObject {
  private _anarchy;
  private _civics;
  private _player;
  private _settling;
  constructor(player: Player, civics: string[]);
  player(): Player;
  civics(): string[];
  anarchy(): number;
  settling(): number;
  /** Takes up `civics`, after `anarchy` turns of it, and holds to them for `settling` turns. */
  change(civics: string[], anarchy: number, settling: number): void;
  /** Has to make do with `civics`, and is no less free to change them than before. */
  fallBackOn(civics: string[]): void;
  /** More of it, for something else that's changed. */
  addAnarchy(turns: number): void;
  /** There's no more of it. Says whether there was any. */
  endAnarchy(): boolean;
  /** A turn nearer to being free to change again. */
  settle(): void;
  /** A turn of Anarchy is over: says whether that was the last. */
  endTurnOfAnarchy(): boolean;
}
export declare class PlayerCivicsRegistry extends EntityRegistry<PlayerCivics> {
  private _byPlayer;
  constructor();
  getByPlayer(player: Player): PlayerCivics | null;
  /** The same, beginning with `civics` the first time it's wanted. */
  forPlayer(player: Player, civics: string[]): PlayerCivics;
}
/** Saved with the game. Whoever isn't among them hasn't changed anything yet. */
export declare const playerCivics: import('@civ-clone/core-game/Extension').Extension<PlayerCivicsRegistry>;
export default PlayerCivics;
