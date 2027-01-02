import { Game } from '@civ-clone/core-game';
import { ManhattanProject } from '../../projects/Projects';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { apart } from '../../world/lib/apart';
import { areEnemies } from '../../diplomacy/lib/enemies';
import { hasMet } from '../../diplomacy/lib/hasMet';
import { heldBy, holderOf } from '@civ-clone/core-territory/TileOwner';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { isSeenBy } from '@civ-clone/base-unit-seen/lib/seen';
import { projectTable } from '../../projects/projectTable';
import { projectsDone } from '../../projects/ProjectRegistry';
import { unitEntry } from '../../unit/unitTable';

/** Whether anybody has carried out the Manhattan Project: then everybody may make nuclear weapons, and shelter from them. */
export const areKnown = (game: Pick<Game, 'extension'>): boolean =>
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

type WarGame = Pick<Game, 'interactions' | 'playerWorlds' | 'rules' | 'units'>;

/** Everybody but `unit`'s player who has land, or anybody that player can see, on `tiles`. */
const victimsOn = (
  unit: Unit,
  tiles: Tile[],
  game: Pick<Game, 'rules' | 'units'>
): Player[] => {
  const victims = new Set<Player>();

  tiles.forEach((tile) => {
    const holder = holderOf(tile);

    if (holder !== null) {
      victims.add(holder);
    }

    game.units
      .getByTile(tile)
      .filter(
        (other) =>
          !other.destroyed() && isSeenBy(other, unit.player(), game.rules)
      )
      .forEach((other) => victims.add(other.player()));
  });

  victims.delete(unit.player());

  return [...victims];
};

/** Everybody else who has land or units where `unit` lays waste over `tile`. */
export const victimsAt = (
  unit: Unit,
  tile: Tile,
  game: Pick<Game, 'rules' | 'units'>
): Player[] => victimsOn(unit, blastTiles(tile, blastOf(unit) ?? 0), game);

/** Whether `player` is at war with `other`: not only with no peace between them, as there is with somebody unmet. */
export const isAtWarWith = (
  player: Player,
  other: Player,
  game: Pick<Game, 'interactions'>
): boolean =>
  isBarbarian(other) ||
  isBarbarian(player) ||
  (hasMet(player, other, game) && areEnemies(player, other, game));

/** Whether `unit` can be sent at `tile` from where it is: not so near that it's caught in it, nor further than it goes. */
const isInReach = (unit: Unit, blast: number, tile: Tile): boolean => {
  const { distance } = apart(unit.tile(), tile),
    reach = unitEntry(unit)?.airRange ?? Infinity;

  return distance > blast && distance <= reach;
};

/**
 * Whether `unit` may be sent at `tile`, somewhere its player knows of: there's somebody there to be hit, and its player is
 *  at war with all of them. It goes by what they know of: who's on a tile nearby they've never seen isn't given away. The
 *  original lets one be wasted on nobody, too.
 */
export const mayStrike = (unit: Unit, tile: Tile, game: WarGame): boolean => {
  const blast = blastOf(unit);

  if (blast === null || !isInReach(unit, blast, tile)) {
    return false;
  }

  const player = unit.player(),
    known = game.playerWorlds.getByPlayer(player);

  if (!known.includes(tile)) {
    return false;
  }

  const victims = victimsOn(
    unit,
    blastTiles(tile, blast).filter((each) => known.includes(each)),
    game
  );

  return (
    victims.length > 0 &&
    victims.every((victim) => isAtWarWith(player, victim, game))
  );
};

/** Everywhere `unit` may be sent now. */
export const strikeTargets = (
  unit: Unit,
  game: WarGame & Pick<Game, 'cities' | 'players'>
): Tile[] => {
  const blast = blastOf(unit),
    player = unit.player();

  if (blast === null) {
    return [];
  }

  // Only about what somebody they're at war with has: there's nothing to be had of asking about the rest of the world.
  const about = new Set<Tile>();

  game.players
    .entries()
    .filter((other) => other !== player && isAtWarWith(player, other, game))
    .forEach((other) =>
      [
        ...game.cities
          .getByPlayer(other)
          .flatMap((city) => heldBy(city) ?? [city.tile()]),
        ...game.units.getByPlayer(other).map((each) => each.tile()),
      ].forEach((tile) =>
        blastTiles(tile, blast).forEach((each) => about.add(each))
      )
    );

  return [...about].filter((tile) => mayStrike(unit, tile, game));
};

const defences = projectTable.filter(
  ({ entry }) => entry.nukeInterception !== undefined
);

/** How many nuclear weapons in a hundred the best defence any of `victims` has would stop, if none of them got past it. */
export const defenceOf = (
  victims: Player[],
  game: Pick<Game, 'extension'>
): number => {
  const done = game.extension(projectsDone);

  return Math.max(
    0,
    ...defences
      .filter(({ item }) =>
        victims.some((victim) => done.count(item, victim) > 0)
      )
      .map(({ entry }) => entry.nukeInterception!)
  );
};

/** How likely one of `unit`'s is to be stopped by the best defence any of `victims` has, in percent. */
export const chanceOfStopping = (
  unit: Unit,
  victims: Player[],
  game: Pick<Game, 'extension'>
): number =>
  Math.floor(
    (defenceOf(victims, game) *
      (100 - (unitEntry(unit)?.evasionProbability ?? 0))) /
      100
  );
