import { KnownResource, resourceTable } from '../resourceTable';
import { featureTable, terrainEntry } from '../../world/terrainTable';
import { isHill, isPeak, isRiverSide } from '../../world/lib/onTile';
import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
import { bonusClasses } from '../../tables/bonusClasses';
import { resourceOn } from './resourceOn';
import { nearestSize } from '../../world/lib/worldSize';

/** How far `tile` is from the equator, of 90. */
export const latitudeOf = (tile: Tile, world: World): number => {
  const middle = (world.height() - 1) / 2;

  return middle === 0 ? 0 : (Math.abs(tile.y() - middle) / middle) * 90;
};

// As the game counts a distance: a step across a corner is a step and a half.
const distanceBetween = (a: Tile, b: Tile, world: World): number => {
  const along = (from: number, to: number, size: number): number =>
      Math.min(Math.abs(from - to), size - Math.abs(from - to)),
    x = along(a.x(), b.x(), world.width()),
    y = along(a.y(), b.y(), world.height());

  return Math.max(x, y) + Math.floor(Math.min(x, y) / 2);
};

// Every tile with the body of land or water it's part of. Coast and Ocean are the same water.
const bodiesOf = (tiles: Tile[]): Map<Tile, Set<Tile>> => {
  const bodies = new Map<Tile, Set<Tile>>();

  tiles.forEach((start) => {
    if (bodies.has(start)) {
      return;
    }

    const body = new Set<Tile>([start]);

    for (const tile of body) {
      bodies.set(tile, body);
      tile
        .getNeighbours()
        .filter((beside) => beside.isWater() === start.isWater())
        .forEach((beside) => body.add(beside));
    }
  });

  return bodies;
};

/**
 * Lays `world`'s resources as the game does: in the order it gives, as many of each as it says for the players and for
 *  the tiles that suit it, and not beside another. Some are all on one continent, or as few as will hold them, so that
 *  who has them is worth a trade or a war; the widest continent with the fewest such resources is taken first. Some are
 *  in clumps.
 */
export const placeResources = (
  world: World,
  terrainFeatureRegistry: TerrainFeatureRegistry,
  randomNumberGenerator: () => number
): void => {
  const tiles = world.entries() as Tile[],
    bodies = bodiesOf(tiles),
    { defaultPlayers } = nearestSize(world.width() * world.height()),
    random = (below: number): number =>
      Math.floor(randomNumberGenerator() * below),
    // What's been laid, by this or by whoever drew the world.
    laid = new Map<Tile, KnownResource>(),
    shuffled = (sites: Tile[]): Tile[] =>
      sites
        .map((tile): [number, Tile] => [randomNumberGenerator(), tile])
        .sort(([a], [b]) => a - b)
        .map(([, tile]) => tile),
    within = (tile: Tile, range: number): Tile[] =>
      range === 0
        ? [tile]
        : (tile.getSurroundingArea(range).entries() as Tile[]),
    growingOn = (tile: Tile): string | null =>
      terrainFeatureRegistry
        .getByTerrain(tile.terrain())
        .map(
          (feature) =>
            featureTable.find(
              ({ feature: FeatureType }) => feature instanceof FeatureType
            )?.entry.key
        )
        .find((key) => key !== undefined) ?? null,
    // Whether any city could ever work it: water has to be near land that isn't a Peak.
    inReach = (tile: Tile): boolean =>
      within(tile, 2).some(
        (other) =>
          other.isLand() &&
          !isPeak(other) &&
          distanceBetween(tile, other, world) <= 2
      ),
    // What matters of each tile, which is the same for every resource. There's nothing of a Peak, or of water out of reach.
    sitesToUse = tiles
      .filter((tile) => !isPeak(tile) && (tile.isLand() || inReach(tile)))
      .map((tile) => ({
        tile,
        ground: terrainEntry(tile.terrain())?.key ?? '',
        growing: growingOn(tile),
        hill: isHill(tile, terrainFeatureRegistry),
        latitude: latitudeOf(tile, world),
        river: isRiverSide(tile, terrainFeatureRegistry),
        size: bodies.get(tile)!.size,
      })),
    sitesFor = ({ entry }: KnownResource): Tile[] =>
      sitesToUse
        .filter(
          ({ tile, ground, growing, hill, latitude, river, size }) =>
            !laid.has(tile) &&
            (growing === null
              ? entry.terrainBooleans?.[ground] === 1
              : entry.featureBooleans?.[growing] === 1 &&
                entry.featureTerrainBooleans?.[ground] === 1) &&
            (tile.isWater() || (hill ? entry.hills : entry.flatlands)) &&
            !(entry.noRiverSide && river) &&
            size >= (entry.minAreaSize ?? 0) &&
            latitude >= (entry.minLatitude ?? 0) &&
            latitude <= (entry.maxLatitude ?? 90)
        )
        .map(({ tile }) => tile),
    countOf = (known: KnownResource): number =>
      [...laid.values()].filter((other) => other === known).length,
    mayLie = (tile: Tile, known: KnownResource): boolean => {
      const { entry } = known;

      if (
        laid.has(tile) ||
        tile.getNeighbours().some((beside) => {
          const other = laid.get(beside);

          return other !== undefined && other !== known;
        })
      ) {
        return false;
      }

      if (tile.isWater() && entry.minLandPercent) {
        const onLand = [...laid].filter(
          ([other, resource]) => resource === known && other.isLand()
        ).length;

        if (
          Math.floor((onLand * 100) / (countOf(known) + 1)) <
          entry.minLandPercent
        ) {
          return false;
        }
      }

      // Neither another of its kind near, nor another of itself.
      const apart = (
        range: number,
        is: (other: KnownResource) => boolean
      ): boolean =>
        range === 0 ||
        ![...laid].some(
          ([other, resource]) =>
            is(resource) &&
            bodies.get(other) === bodies.get(tile) &&
            distanceBetween(tile, other, world) <= range
        );

      return (
        apart(
          bonusClasses.find(({ key }) => key === entry.bonusClassType)
            ?.unique ?? 0,
          (other) => other.entry.bonusClassType === entry.bonusClassType
        ) && apart(entry.unique ?? 0, (other) => other === known)
      );
    },
    lay = (tile: Tile, known: KnownResource): void => {
      laid.set(tile, known);
      terrainFeatureRegistry.register(new known.resource(tile.terrain()));
      tile.clearYieldCache(null);
    },
    wanted = (known: KnownResource, sites: Tile[]): number => {
      const { constAppearance, player, rands, tilesPer } = known.entry,
        often =
          (constAppearance ?? 0) +
          random(rands?.randApp1 ?? 0) +
          random(rands?.randApp2 ?? 0),
        forTiles = tilesPer ? Math.floor(sites.length / tilesPer) : 0,
        forPlayers = Math.floor((defaultPlayers * (player ?? 0)) / 100);

      return Math.max(1, Math.floor((often * (forTiles + forPlayers)) / 100));
    },
    // Lays as many of `left` as there's room for among `sites`, and says how many it couldn't.
    spread = (known: KnownResource, sites: Tile[], left: number): number => {
      const { groupRand, groupRange } = known.entry,
        among = new Set(sites);

      for (const site of sites) {
        if (left === 0) {
          break;
        }

        if (!mayLie(site, known)) {
          continue;
        }

        lay(site, known);
        left--;

        for (const beside of groupRange ? within(site, groupRange) : []) {
          if (
            left > 0 &&
            among.has(beside) &&
            mayLie(beside, known) &&
            random(100) < (groupRand ?? 0)
          ) {
            lay(beside, known);
            left--;
          }
        }
      }

      return left;
    };

  tiles.forEach((tile) => {
    const known = resourceOn(tile, terrainFeatureRegistry);

    if (known !== null) {
      laid.set(tile, known);
    }
  });

  const onMap = resourceTable.filter(
      ({ entry }) => entry.constAppearance !== undefined
    ),
    orders = [
      ...new Set(onMap.map(({ entry }) => entry.placementOrder ?? 0)),
    ].sort((a, b) => a - b);

  orders
    .flatMap((order) =>
      onMap.filter(({ entry }) => (entry.placementOrder ?? 0) === order)
    )
    .forEach((known) => {
      const sites = sitesFor(known);
      let left = wanted(known, sites) - countOf(known);

      if (left <= 0) {
        return;
      }

      if (!known.entry.area) {
        spread(known, shuffled(sites), left);

        return;
      }

      // How many tiles a continent has for each resource that's only on some of them, this one included.
      const worth = (body: Set<Tile>): number =>
        Math.floor(
          body.size /
            (new Set(
              [...laid]
                .filter(
                  ([tile, { entry }]) => entry.area && bodies.get(tile) === body
                )
                .map(([, other]) => other)
            ).size +
              1)
        );

      for (const [, body] of [
        ...new Set(sites.map((tile) => bodies.get(tile)!)),
      ]
        .map((body): [number, Set<Tile>] => [worth(body), body])
        .sort(([a], [b]) => b - a)) {
        if (left === 0) {
          break;
        }

        left = spread(
          known,
          shuffled(sites.filter((tile) => bodies.get(tile) === body)),
          left
        );
      }
    });
};

export default placeResources;
