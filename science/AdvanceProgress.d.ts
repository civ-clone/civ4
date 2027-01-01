import Advance from '@civ-clone/core-science/Advance';
import DataObject from '@civ-clone/core-data-object/DataObject';
import EntityRegistry from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
/**
 * What a player has found out of each advance they aren't at, by its name: what's put aside is there to take up again.
 *  And which they are at, whose own is with their research.
 */
export declare class AdvanceProgress extends DataObject {
  private _at;
  private _found;
  private _player;
  constructor(player: Player);
  player(): Player;
  at(): string | null;
  setAt(name: string | null): void;
  found(): {
    [name: string]: number;
  };
  of(advance: typeof Advance): number;
  set(name: string, amount: number): void;
  /** All there is of `name`, which is somewhere else from now on. */
  take(name: string): number;
}
export declare class AdvanceProgressRegistry extends EntityRegistry<AdvanceProgress> {
  private _byPlayer;
  constructor();
  getByPlayer(player: Player): AdvanceProgress | null;
  forPlayer(player: Player): AdvanceProgress;
}
export declare const advanceProgress: import('@civ-clone/core-game/Extension').Extension<AdvanceProgressRegistry>;
export default AdvanceProgress;
