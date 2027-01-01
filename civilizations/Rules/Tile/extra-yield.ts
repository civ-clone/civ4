import City from '@civ-clone/core-city/City';
import CityTileYield from '@civ-clone/core-city/Rules/CityTileYield';
import Effect from '@civ-clone/core-rule/Effect';
import { Low } from '@civ-clone/core-rule/Priorities';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Yield from '@civ-clone/core-yield/Yield';
import YieldModifier from '@civ-clone/core-world/Rules/YieldModifier';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';
import { traitsOf } from '../../lib/traits';
import { yieldTypes } from '../../../city/lib/yieldTypes';

/** How much more there is of something where there's enough of it, for a leader with an eye for it. */
const EXTRA_YIELD = 1;

const addExtra = (player: Player, yields: Yield[]): void =>
  traitsOf(player).forEach(({ extraYieldThresholds, key }) =>
    Object.entries(extraYieldThresholds ?? {})
      .filter(
        ([kind, enough]) =>
          reduceYield(yields, yieldTypes[kind] as unknown as typeof Yield) >=
            enough &&
          // Once for the land, and not again for a city there.
          !yields.some(
            (each) =>
              each instanceof yieldTypes[kind] &&
              each.values().some(([, provider]) => provider === key)
          )
      )
      .forEach(([kind]) => yields.push(new yieldTypes[kind](EXTRA_YIELD, key)))
  );

/** What a Financial leader makes of a tile that's worth something already, by itself or with what its city's buildings add. */
export const getRules = (): (CityTileYield | YieldModifier)[] => [
  new YieldModifier(
    'civ4-civilizations:tile/yield-modifier/extra',
    new Low(),
    new Effect((tile: Tile, player: Player | null, yields: Yield[]): void => {
      if (player !== null) {
        addExtra(player, yields);
      }
    })
  ),
  new CityTileYield(
    'civ4-civilizations:city/tile-yield/extra',
    new Low(),
    new Effect((city: City, tile: Tile, yields: Yield[]): void =>
      addExtra(city.player(), yields)
    )
  ),
];

export default getRules;
