import City from '@civ-clone/core-city/City';
import Fortifies from '@civ-clone/base-unit-trait-fortifies/Fortifies';
import FoundsCities from '@civ-clone/base-unit-trait-founds-cities/FoundsCities';
import { Game } from '@civ-clone/core-game';
import { Land } from '../../unit/Types';
import Player from '@civ-clone/core-player/Player';
import { Settlers } from '../../unit/Units';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { areEnemies } from '../../diplomacy/lib/enemies';
import { isSeenBy } from '@civ-clone/base-unit-seen/lib/seen';
import { unitEntry } from '../../unit/unitTable';

/** How many guards a city has before it sends anybody away to found another: one to stay and one to go with them. */
export const GUARDS_TO_SETTLE = 2;

/** Whether `unit` can hold a tile on land: those who explore are no match for anybody who'd come for it. */
export const isGuard = (unit: Unit): boolean =>
  unit instanceof Land &&
  unit.hasTrait(Fortifies) &&
  unitEntry(unit)?.combatType !== 'Recon' &&
  unit.defence().value() > 0;

/** `player`'s guards on `tile`. */
export const guardsOn = (
  tile: Tile,
  player: Player,
  { units }: Pick<Game, 'units'>
): Unit[] =>
  units
    .getByTile(tile)
    .filter(
      (unit) => !unit.destroyed() && unit.player() === player && isGuard(unit)
    );

/** Whether anybody of `player`'s on `tile` is there to found a city. */
export const hasFounders = (
  tile: Tile,
  player: Player,
  { units }: Pick<Game, 'units'>
): boolean =>
  units
    .getByTile(tile)
    .some(
      (unit) =>
        !unit.destroyed() &&
        unit.player() === player &&
        unit.hasTrait(FoundsCities)
    );

/** Whether `city` has, or is getting ready, somebody who'll leave it to found another. */
export const sendsFounders = (
  city: City,
  game: Pick<Game, 'cityBuilds' | 'units'>
): boolean =>
  hasFounders(city.tile(), city.player(), game) ||
  (game.cityBuilds.getByCity(city).building()?.item() as unknown) === Settlers;

/** Whether `player` has ever seen `tile`. */
export const knows = (
  player: Player,
  tile: Tile,
  { playerWorlds }: Pick<Game, 'playerWorlds'>
): boolean => playerWorlds.getByPlayer(player).getByTile(tile) !== null;

/** How near an enemy is, in tiles, to be on somebody before they can get away. */
export const DANGER_WITHIN = 2;

/** Whoever `player` can see near `tile` that could fall on it. */
export const threatsTo = (tile: Tile, player: Player, game: Game): Unit[] =>
  tile
    .getSurroundingArea(DANGER_WITHIN)
    .entries()
    .filter((near) => knows(player, near, game))
    .flatMap((near) => game.units.getByTile(near))
    .filter(
      (unit) =>
        unit.player() !== player &&
        !unit.destroyed() &&
        unit instanceof Land &&
        unit.attack().value() > 0 &&
        areEnemies(unit.player(), player, game) &&
        isSeenBy(unit, player, game.rules)
    );

/** Whether an enemy `player` knows of is near `tile`, with nobody there to hold it: no place to send anybody to work. */
export const isDangerous = (tile: Tile, player: Player, game: Game): boolean =>
  guardsOn(tile, player, game).length === 0 &&
  threatsTo(tile, player, game).length > 0;
