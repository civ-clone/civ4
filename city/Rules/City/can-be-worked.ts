import CanBeWorked from '@civ-clone/core-city/Rules/CanBeWorked';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import { advanceTable } from '../../../science/advanceTable';
import { holderOf } from '@civ-clone/core-territory/TileOwner';

const fishing = advanceTable.filter(({ entry }) => entry.waterWork);

/** Besides what's so in any game. */
export const getRules = ({
  playerResearch,
}: Pick<Game, 'playerResearch'>): CanBeWorked[] => [
  new CanBeWorked(
    'civ4-city:city/can-be-worked/water',
    new Criterion((tile: Tile): boolean => tile.isWater()),
    new Effect((tile: Tile, city: City): boolean =>
      fishing.some(({ advance }) =>
        playerResearch.getByPlayer(city.player()).completed(advance)
      )
    )
  ),

  // Peaks and frozen seas among them.
  new CanBeWorked(
    'civ4-city:city/can-be-worked/makes-something',
    new Effect((tile: Tile, city: City): boolean =>
      city.tileYields(tile).some((tileYield) => tileYield.value() > 0)
    )
  ),

  new CanBeWorked(
    'civ4-city:city/can-be-worked/not-held-by-another',
    new Effect((tile: Tile, city: City): boolean =>
      [null, city.player()].includes(holderOf(tile))
    )
  ),
];

export default getRules;
