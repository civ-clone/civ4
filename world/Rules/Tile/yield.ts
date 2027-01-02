import { Food, Production, Trade } from '../../Yields';
import { featureEntry, terrainEntry } from '../../terrainTable';
import { isHill, isPeak, isOnRiver } from '../../lib/onTile';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import Tile from '@civ-clone/core-world/Tile';
import { Yield as TileYield } from '@civ-clone/core-world/Rules/Yield';
import Yield from '@civ-clone/core-yield/Yield';
import { isLake } from '../../lib/freshWater';
import { resourceKnownTo } from '../../../resources/lib/resourceOn';
import { yields } from '../../../tables/yields';

/** What a tile makes of each, as the tables name them. */
export type Amounts = { food: number; production: number; commerce: number };

type Kind = keyof Amounts;

const kinds: [Kind, new (value: number, provider?: string) => Yield][] = [
    ['food', Food],
    ['production', Production],
    ['commerce', Trade],
  ],
  changeOf = (kind: Kind, change: 'hillsChange' | 'lakeChange'): number =>
    yields.find(({ key }) => key.toLowerCase() === kind)?.[change] ?? 0;

/**
 * What `tile` makes before anybody works on it: its ground, a hill's and a lake's changes, what grows there and the river
 *  by it, and the `resource` on it. Never less than nothing. Woods take the commerce of a river from the ground
 *  beneath them. Nobody works a Peak or a frozen sea, whatever is there.
 */
export const natureOf = (
  tile: Tile,
  terrainFeatureRegistry: TerrainFeatureRegistry,
  resource: Partial<Amounts> = {}
): Amounts => {
  const terrain = tile.terrain(),
    ground = terrainEntry(terrain),
    over = terrainFeatureRegistry
      .getByTerrain(terrain)
      .map(featureEntry)
      .filter((entry) => entry !== null)[0],
    hill = isHill(tile, terrainFeatureRegistry),
    lake = isLake(tile),
    river = isOnRiver(tile, terrainFeatureRegistry),
    made = { food: 0, production: 0, commerce: 0 };

  if (ground === null || isPeak(tile) || over?.impassable) {
    return made;
  }

  kinds.forEach(([kind]) => {
    made[kind] = Math.max(
      0,
      (ground.yields?.[kind] ?? 0) +
        (hill ? changeOf(kind, 'hillsChange') : 0) +
        (lake ? changeOf(kind, 'lakeChange') : 0) +
        (over?.yieldChanges?.[kind] ?? 0) +
        (resource[kind] ?? 0) +
        (river && kind === 'commerce'
          ? (over ? over.riverYieldChange : ground.riverYieldChange)
              ?.commerce ?? 0
          : 0)
    );
  });

  return made;
};

export const getRules = (
  game: Pick<Game, 'extension' | 'playerResearch' | 'terrainFeatures'>
): TileYield[] => [
  new TileYield(
    'civ4-world:tile/yield/nature',
    new Effect((tile: Tile, player: Player | null): Yield[] => {
      const made = natureOf(
        tile,
        game.terrainFeatures,
        resourceKnownTo(tile, player, game)?.entry.yieldChanges
      );

      return kinds
        .filter(([kind]) => made[kind] > 0)
        .map(
          ([kind, YieldType]) =>
            new YieldType(made[kind], tile.terrain().constructor.name)
        );
    })
  ),
];

export default getRules;
