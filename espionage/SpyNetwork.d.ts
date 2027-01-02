import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
/** All the espionage points a player has ever made, which spies go by on both sides, and what this turn's cities have made. */
export declare class SpyNetwork extends DataObject {
  private _ever;
  private _made;
  private _player;
  constructor(player: Player);
  ever(): number;
  made(): number;
  player(): Player;
  add(points: number): void;
  make(points: number): void;
  /** What's been made since this was last asked, in whole points: what's left over is kept for the next turn. */
  take(): number;
}
export declare class SpyNetworkRegistry extends EntityRegistry<SpyNetwork> {
  private _byPlayer;
  constructor();
  getByPlayer(player: Player): SpyNetwork | null;
  /** The same, made the first time it's asked for: only to change, as one made is saved. */
  forPlayer(player: Player): SpyNetwork;
}
/** Saved with the game. */
export declare const spyNetworks: import('@civ-clone/core-game/Extension').Extension<SpyNetworkRegistry>;
export default SpyNetwork;
