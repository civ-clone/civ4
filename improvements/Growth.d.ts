import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
/** How far something that grows when it's worked, a Cottage say, has come towards what it grows into. */
export declare class Growth extends DataObject {
  private _improvement;
  private _value;
  constructor(improvement: TileImprovement);
  improvement(): TileImprovement;
  value(): number;
  add(value: number): void;
}
export declare class GrowthRegistry extends EntityRegistry<Growth> {
  private _byImprovement;
  constructor();
  /** How far `improvement` has come: nowhere, until it's been worked. */
  valueOf(improvement: TileImprovement): number;
  add(improvement: TileImprovement, value: number): number;
  forget(improvement: TileImprovement): void;
}
export declare const growths: import('@civ-clone/core-game/Extension').Extension<GrowthRegistry>;
export default Growth;
