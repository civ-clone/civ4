import { Game } from '@civ-clone/core-game';
import { ManhattanProject } from '../../projects/Projects';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { apart } from '../../world/lib/apart';
import { areEnemies } from '../../diplomacy/lib/enemies';
import { canDefend } from '../../unit/lib/battle';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { isSeenBy } from '@civ-clone/base-unit-seen/lib/seen';
import { projectTable } from '../../projects/projectTable';
import { projectsDone } from '../../projects/ProjectRegistry';
import { unitEntry } from '../../unit/unitTable';

/** Whether anybody has carried out the Manhattan Project: then everybody may make nuclear weapons, and shelter from them. */
export const areAllowed = (game: Pick<Game, 'extension'>): boolean =>
  game.extension(projectsDone).count(ManhattanProject) > 0;

/** How far about it `unit` lays waste, or nothing for one that isn't a nuclear weapon. */
export const blastOf = (unit: Unit): number | null =>
  unitEntry(unit)?.nukeRange ?? null;

/** Every tile no more than `range` from `tile`, whichever way, and `tile` itself. */
export const blastTiles = (tile: Tile, range: number): Tile[] => {
  const tiles = new Set<Tile>([tile]);

  for (let step = 0; step < range; step++) {
    [...tiles].forEach((each) =>
      each.getNeighbours().forEach((other) => tiles.add(other))
    );
  }

  return [...tiles];
};

/** Everybody but `unit`'s player who has land, or soldiers that player knows of, where `unit` would lay waste over `tile`. */
export const victimsAt = (
  unit: Unit,
  tile: Tile,
  game: Pick<Game, 'rules' | 'units'>
): Player[] => {
  const victims = new Set<Player>();

  blastTiles(tile, blastOf(unit) ?? 0).forEach((each) => {
    const holder = holderOf(each);

    if (holder !== null) {
      victims.add(holder);
    }

    game.units
      .getByTile(each)
      .filter(
        (other) =>
          !other.destroyed() &&
          canDefend(other) &&
          isSeenBy(other, unit.player(), game.rules)
      )
      .forEach((other) => victims.add(other.player()));
  });

  victims.delete(unit.player());

  return [...victims];
};

/** Whether `unit` can be sent at `tile` from where it is: not so near that it's caught in it, nor further than it goes. */
const isInReach = (unit: Unit, tile: Tile): boolean => {
  const blast = blastOf(unit),
    { distance } = apart(unit.tile(), tile),
    reach = unitEntry(unit)?.airRange ?? Infinity;

  return blast !== null && distance > blast && distance <= reach;
};

/**
 * Whether `unit` may be sent at `tile`, somewhere its player knows of: there's somebody there to be hit, and its player is
 *  at war with all of them. The original lets one be wasted on nobody, too.
 */
export const mayStrike = (
  unit: Unit,
  tile: Tile,
  game: Pick<Game, 'interactions' | 'playerWorlds' | 'rules' | 'units'>
): boolean => {
  if (
    !isInReach(unit, tile) ||
    !game.playerWorlds.getByPlayer(unit.player()).includes(tile)
  ) {
    return false;
  }

  const victims = victimsAt(unit, tile, game);

  return (
    victims.length > 0 &&
    victims.every((victim) => areEnemies(unit.player(), victim, game))
  );
};

const defences = projectTable.filter(
  ({ entry }) => entry.nukeInterception !== undefined
);

/** How likely one of `unit`'s is to be stopped by the best defence any of `victims` has, in percent. */
export const chanceOfStopping = (
  unit: Unit,
  victims: Player[],
  game: Pick<Game, 'extension'>
): number => {
  const done = game.extension(projectsDone),
    best = Math.max(
      0,
      ...defences
        .filter(({ item }) =>
          victims.some((victim) => done.count(item, victim) > 0)
        )
        .map(({ entry }) => entry.nukeInterception!)
    );

  return Math.floor(
    (best * (100 - (unitEntry(unit)?.evasionProbability ?? 0))) / 100
  );
};
