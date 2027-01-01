import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { Workers } from '../Units';
import { areEnemies } from '../../diplomacy/lib/enemies';
import { canDefend } from './battle';
import { hidesNationality } from './territory';
import { isBarbarianUnit } from './barbarians';
import { isGuest } from './guests';
import { isSeenBy } from '@civ-clone/base-unit-seen/lib/seen';
import { defines } from '../../tables/defines';
import { tire } from '../../war-weariness/lib/tire';
import { unitEntry } from '../unitTable';

export type CaptureGame = Pick<
  Game,
  | 'cities'
  | 'engine'
  | 'extension'
  | 'interactions'
  | 'rules'
  | 'transports'
  | 'units'
>;

/** What was captured on a tile from one player, and what was destroyed: the names of their kinds as they were lost. */
export interface Haul {
  from: Player;
  captured: string[];
  destroyed: string[];
}

/** Whether `unit` and `other` fight where they meet: nobody is at peace with a ship they can't tell the owner of. */
export const fights = (
  unit: Unit,
  other: Unit,
  { interactions }: Pick<CaptureGame, 'interactions'>
): boolean =>
  unit.player() !== other.player() &&
  (hidesNationality(unit) ||
    hidesNationality(other) ||
    areEnemies(unit.player(), other.player(), { interactions }));

/** The others on `tile` that `unit`'s player knows of: nobody is stopped, or given away, by one they can't see. */
const othersOn = (
  tile: Tile,
  unit: Unit,
  { rules, units }: CaptureGame
): Unit[] =>
  units
    .getByTile(tile)
    .filter(
      (other) =>
        other.player() !== unit.player() &&
        !other.destroyed() &&
        isSeenBy(other, unit.player(), rules)
    );

/** Those found once a city is taken: its harbour is searched, unseen ships and all, and only a spy gets away. */
const foundIn = (tile: Tile, by: Unit, game: CaptureGame): Unit[] =>
  game.cities.getByTile(tile) === null
    ? othersOn(tile, by, game)
    : game.units
        .getByTile(tile)
        .filter(
          (other) =>
            !other.destroyed() &&
            unitEntry(other)?.invisible !== true &&
            fights(by, other, game)
        );

/** Who `ship` carries. */
export const aboard = (
  ship: Unit,
  { transports }: Pick<CaptureGame, 'transports'>
): Unit[] =>
  transports
    .getByTransport(ship as never)
    .map((manifest) => manifest.unit() as unknown as Unit);

/** Whether nobody on `tile` stops `unit` from walking in: there are only its enemies, and none can defend itself. */
export const isUndefended = (
  tile: Tile,
  unit: Unit,
  game: CaptureGame
): boolean =>
  othersOn(tile, unit, game).every(
    (other) =>
      isGuest(other, game) || (fights(unit, other, game) && !canDefend(other))
  );

/** Whether `unit` ever takes a city: gunships don't, nor do beasts. */
export const takesCities = (unit: Unit): boolean => {
  const entry = unitEntry(unit);

  return entry?.noCapture !== true && entry?.animal !== true;
};

/**
 * `by` has whoever on `tile` can't defend themselves: Settlers and Workers are put to work, and the rest are lost. So is
 *  everybody aboard a ship that's lost, soldiers too.
 */
export const takeAll = (by: Unit, tile: Tile, game: CaptureGame): void => {
  const player = by.player(),
    hauls = new Map<Player, Haul>(),
    keeps = takesCities(by) && !isBarbarianUnit(by),
    lost = foundIn(tile, by, game)
      // Whoever is aboard goes the way of their ship.
      .filter((other) => !canDefend(other) && !game.transports.hasUnit(other)),
    isCaptured = (other: Unit): boolean =>
      keeps && unitEntry(other)?.capture === 'Worker';

  // All told of first, as losing one can be the end of their player, and of all the rest with them.
  lost.forEach((other): void => {
    const from = other.player(),
      haul = hauls.get(from) ?? { from, captured: [], destroyed: [] };

    (isCaptured(other) ? haul.captured : haul.destroyed).push(
      other.sourceClass().name
    );
    haul.destroyed.push(
      ...aboard(other, game)
        // Nobody knew of a spy.
        .filter((unit) => unitEntry(unit)?.invisible !== true)
        .map((unit) => unit.sourceClass().name)
    );
    hauls.set(from, haul);

    if (!hidesNationality(by) && !hidesNationality(other)) {
      tire(from, player, tile, defines.WW_UNIT_CAPTURED, game);
      tire(player, from, tile, defines.WW_CAPTURED_UNIT, game);
    }
  });

  lost.forEach((other): void => {
    if (!other.destroyed()) {
      other.destroy(player);
    }

    if (isCaptured(other)) {
      new Workers(null, player, tile, game.rules).moves().set(0);
    }
  });

  hauls.forEach((haul): void => {
    game.engine.emit('units:captured', by, haul, tile);
  });
};
