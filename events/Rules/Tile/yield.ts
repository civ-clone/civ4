import { YIELD, fortunesOf } from '../../Fortune';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import { Yield as TileYield } from '@civ-clone/core-world/Rules/Yield';
import Yield from '@civ-clone/core-yield/Yield';
import { yieldsOf } from '../../../city/lib/yieldTypes';

/** What events have a tile make more or less of. */
export const getRules = (game: Pick<Game, 'extension'>): TileYield[] => [
  new TileYield(
    'civ4-events:tile/yield/event',
    new Effect((tile: Tile): Yield[] =>
      yieldsOf(Object.fromEntries(fortunesOf(tile, YIELD, game)), 'event')
    )
  ),
];

export default getRules;
