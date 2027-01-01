import {
  Coast,
  Desert,
  Grassland,
  Ice,
  Ocean,
  Plains,
  Tundra,
} from '../Terrains';
import { FloodPlains, Forest, Hill, Jungle, Oasis } from '../TerrainFeatures';
import { isLake } from './freshWater';
import { isHill, isOnRiver } from './onTile';
import { Forest as Forests } from '@civ-clone/base-terrain-forest/Forest';
import { Hills } from '@civ-clone/base-terrain-hills/Hills';
import { Jungle as Jungles } from '@civ-clone/base-terrain-jungle/Jungle';
import { Swamp } from '@civ-clone/base-terrain-swamp/Swamp';
import Terrain from '@civ-clone/core-terrain/Terrain';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
import { defines } from '../../tables/defines';
import { featureTable, suits } from '../terrainTable';

/** The chance that a hill beside woods is wooded itself. A guess. */
export const WOODED_HILLS = 0.4;

const change = (tile: Tile, TerrainType: new () => Terrain): void => {
  tile.setTerrain(new TerrainType());
  tile.clearYieldCache(null);
};

// How often the game puts `FeatureType` where it may be, of 1.
const appearance = (FeatureType: typeof TerrainFeature): number =>
  (featureTable.find(({ feature }) => feature === FeatureType)?.entry
    .appearance ?? 0) / 10000;

/** Fills in the generator's lakes, as it makes far more than the game has: `addLakes` adds those. */
export const fillLakes = (world: World): void =>
  (world.entries() as Tile[])
    .filter(isLake)
    .forEach((tile) => change(tile, Grassland));

/** Makes a lake of some of the land away from any other water, as often as the game does. */
export const addLakes = (
  world: World,
  terrainFeatureRegistry: TerrainFeatureRegistry,
  randomNumberGenerator: () => number
): void =>
  (world.entries() as Tile[]).forEach((tile) => {
    if (
      tile.isLand() &&
      !tile.isCoast() &&
      !isOnRiver(tile, terrainFeatureRegistry) &&
      randomNumberGenerator() * defines.LAKE_PLOT_RAND < 1
    ) {
      terrainFeatureRegistry.unregister(
        ...terrainFeatureRegistry.getByTerrain(tile.terrain())
      );
      change(tile, Coast);
    }
  });

/** Has the sea beside the land Coast, and a lake all Coast: any the generator made Ocean. */
export const shapeWater = (world: World): void =>
  world
    .filter(
      (tile: Tile): boolean =>
        tile.terrain() instanceof Ocean &&
        (tile.getNeighbours().some((beside) => beside.isLand()) || isLake(tile))
    )
    .forEach((tile: Tile): void => change(tile, Coast));

/**
 * Makes the generator's hills and woods into ground with something over it. The ground is what most of the tiles around
 *  it are, of what the game lets that be on, so a wood in the north stands on Tundra.
 */
export const shapeLand = (
  world: World,
  terrainFeatureRegistry: TerrainFeatureRegistry,
  randomNumberGenerator: () => number
): void => {
  const // What the generator made, before any of it changes.
    made = new Map<Tile, Terrain>(
      world.entries().map((tile: Tile) => [tile, tile.terrain()])
    ),
    beside = (tile: Tile, TerrainType: typeof Terrain): boolean =>
      tile
        .getNeighbours()
        .some((other) => made.get(other) instanceof TerrainType),
    // The commonest of `grounds` around `tile`, as far out as it takes to find any, and the first where there's none.
    ground = (tile: Tile, grounds: (typeof Terrain)[]): typeof Terrain => {
      for (const radius of [1, 2, 3]) {
        const around = tile.getSurroundingArea(radius).entries(),
          counts = grounds.map(
            (TerrainType) =>
              around.filter((other) => made.get(other) instanceof TerrainType)
                .length
          ),
          most = Math.max(...counts);

        if (most > 0) {
          return grounds[counts.indexOf(most)];
        }
      }

      return grounds[0];
    },
    put = (
      tile: Tile,
      TerrainType: typeof Terrain,
      ...FeatureTypes: (typeof TerrainFeature)[]
    ): void => {
      change(tile, TerrainType as new () => Terrain);

      FeatureTypes.forEach((FeatureType) =>
        terrainFeatureRegistry.register(new FeatureType(tile.terrain()))
      );
    };

  made.forEach((terrain, tile) => {
    if (terrain instanceof Swamp) {
      return put(tile, Grassland);
    }

    if (terrain instanceof Jungles) {
      return put(tile, Grassland, Jungle);
    }

    if (terrain instanceof Forests) {
      return put(tile, ground(tile, [Grassland, Plains, Tundra]), Forest);
    }

    if (terrain instanceof Hills) {
      const beneath = ground(tile, [Grassland, Plains, Desert, Tundra, Ice]);

      put(tile, beneath, Hill);

      const wood = [
        [Jungles, Jungle] as const,
        [Forests, Forest] as const,
      ].find(
        ([TerrainType, FeatureType]) =>
          beside(tile, TerrainType) && suits(FeatureType, tile.terrain())
      );

      if (wood !== undefined && randomNumberGenerator() < WOODED_HILLS) {
        terrainFeatureRegistry.register(new wood[1](tile.terrain()));
      }
    }
  });
};

/**
 * What the rivers bring once they're there, and the want of them: Flood Plains and Oases. There's no ice on the sea, as the
 *  game puts none on a world that goes round both ways, as these do: it would close seas off.
 */
export const shapeFeatures = (
  world: World,
  terrainFeatureRegistry: TerrainFeatureRegistry,
  randomNumberGenerator: () => number
): void => {
  const oases = new Set<Tile>(),
    add = (tile: Tile, FeatureType: typeof TerrainFeature): void => {
      terrainFeatureRegistry.register(new FeatureType(tile.terrain()));
      tile.clearYieldCache(null);
    };

  world.forEach((tile: Tile): void => {
    if (
      !(tile.terrain() instanceof Desert) ||
      isHill(tile, terrainFeatureRegistry)
    ) {
      return;
    }

    if (isOnRiver(tile, terrainFeatureRegistry)) {
      add(tile, FloodPlains);

      return;
    }

    if (
      !tile
        .getNeighbours()
        .some((beside) => beside.isWater() || oases.has(beside)) &&
      randomNumberGenerator() < appearance(Oasis)
    ) {
      oases.add(tile);
      add(tile, Oasis);
    }
  });
};
