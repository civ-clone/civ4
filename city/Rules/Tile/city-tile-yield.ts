import { workingFor, workingIn } from '../../../buildings/lib/buildings';
import City from '@civ-clone/core-city/City';
import CityTileYield from '@civ-clone/core-city/Rules/CityTileYield';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Low } from '@civ-clone/core-rule/Priorities';
import Tile from '@civ-clone/core-world/Tile';
import Yield from '@civ-clone/core-yield/Yield';
import { featureEntry } from '../../../world/terrainTable';
import { isOnRiver, isPeak } from '../../../world/lib/onTile';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';
import { yieldTypes, yieldsOf } from '../../lib/yieldTypes';
import { yields as yieldTable } from '../../../tables/yields';

/** What a city's buildings, and its player's wonders, add to the tiles it works, and the least that its own tile makes. */
export const getRules = (
  game: Pick<
    Game,
    'cities' | 'cityImprovements' | 'playerResearch' | 'terrainFeatures'
  >
): CityTileYield[] => [
  new CityTileYield(
    'civ4-city:city/tile-yield/water',
    new Criterion(
      (city: City, tile: Tile): boolean =>
        tile.isWater() &&
        !game.terrainFeatures
          .getByTerrain(tile.terrain())
          .some((feature) => featureEntry(feature)?.impassable)
    ),
    new Effect((city: City, tile: Tile, yields: Yield[]): void => {
      workingIn(city, game).forEach(({ building, entry }) =>
        yields.push(...yieldsOf(entry.seaPlotYieldChanges, building.name))
      );
      workingFor(city.player(), game).forEach(({ building, entry }) =>
        yields.push(...yieldsOf(entry.globalSeaPlotYieldChanges, building.name))
      );
    })
  ),

  new CityTileYield(
    'civ4-city:city/tile-yield/river',
    new Criterion(
      (city: City, tile: Tile): boolean =>
        tile.isLand() && !isPeak(tile) && isOnRiver(tile, game.terrainFeatures)
    ),
    new Effect((city: City, tile: Tile, yields: Yield[]): void =>
      workingIn(city, game).forEach(({ building, entry }) =>
        yields.push(...yieldsOf(entry.riverPlotYieldChanges, building.name))
      )
    )
  ),

  new CityTileYield(
    'civ4-city:city/tile-yield/centre',
    new Low(),
    new Criterion((city: City, tile: Tile): boolean => tile === city.tile()),
    new Effect((city: City, tile: Tile, yields: Yield[]): void =>
      yieldTable.forEach(({ key, minCity }) => {
        const YieldType = yieldTypes[key.toLowerCase()],
          short = minCity - reduceYield(yields, YieldType as typeof Yield);

        if (short > 0) {
          yields.push(new YieldType(short, City.name));
        }
      })
    )
  ),
];

export default getRules;
