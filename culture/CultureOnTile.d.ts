import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
/** How much of a player's culture has reached a tile. */
export declare class CultureOnTile extends DataObject {
  private _player;
  private _tile;
  private _value;
  constructor(tile: Tile, player: Player, value?: number);
  player(): Player;
  tile(): Tile;
  value(): number;
  setValue(value: number): void;
}
export declare class CultureOnTileRegistry extends EntityRegistry<CultureOnTile> {
  private _byTile;
  constructor();
  getByTile(tile: Tile): CultureOnTile[];
  valueOf(tile: Tile, player: Player): number;
  add(tile: Tile, player: Player, value: number): void;
  atLeast(tile: Tile, player: Player, value: number): void;
  set(tile: Tile, player: Player, value: number): void;
  private of;
}
export declare const cultureOnTiles: import('@civ-clone/core-game/Extension').Extension<CultureOnTileRegistry>;
export default CultureOnTile;
