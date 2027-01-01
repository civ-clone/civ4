import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** How much of a player's culture has reached a tile. */
export class CultureOnTile extends DataObject {
  private _player: Player;
  private _tile: Tile;
  private _value: number;

  constructor(tile: Tile, player: Player, value: number = 0) {
    super();

    this._player = player;
    this._tile = tile;
    this._value = value;

    this.addKey('player', 'tile', 'value');
  }

  player(): Player {
    return this._player;
  }

  tile(): Tile {
    return this._tile;
  }

  value(): number {
    return this._value;
  }

  setValue(value: number): void {
    this._value = value;
  }
}

export class CultureOnTileRegistry extends EntityRegistry<CultureOnTile> {
  private _byTile = this.index((entry: CultureOnTile): Tile => entry.tile());

  constructor() {
    super(CultureOnTile);
  }

  getByTile(tile: Tile): CultureOnTile[] {
    return this._byTile.get(tile);
  }

  valueOf(tile: Tile, player: Player): number {
    return this.of(tile, player)?.value() ?? 0;
  }

  add(tile: Tile, player: Player, value: number): void {
    this.set(tile, player, this.valueOf(tile, player) + value);
  }

  atLeast(tile: Tile, player: Player, value: number): void {
    this.set(tile, player, Math.max(value, this.valueOf(tile, player)));
  }

  set(tile: Tile, player: Player, value: number): void {
    const existing = this.of(tile, player);

    if (existing !== undefined) {
      existing.setValue(value);
    } else if (value > 0) {
      this.register(new CultureOnTile(tile, player, value));
    }
  }

  private of(tile: Tile, player: Player): CultureOnTile | undefined {
    return this.getByTile(tile).find((entry) => entry.player() === player);
  }
}

export const cultureOnTiles = defineExtension('civ4-culture:tiles', {
  create: () => new CultureOnTileRegistry(),
  disposition: 'state',
});

export default CultureOnTile;
