import { CostContext } from '../../science/lib/cost';
import Advance from '@civ-clone/core-science/Advance';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
type DiscoverGame = CostContext &
  Pick<Game, 'cities' | 'cityGrowth' | 'extension'>;
/** The advance that's most in `unit`'s line, of those its player could turn to next: nothing, if none is at all. */
export declare const advanceFor: (
  unit: Unit,
  { playerResearch }: Pick<Game, 'playerResearch'>
) => typeof Advance | null;
/** How much of `advance` `unit` would find out: the more, the more people its player has, but no more than there is to. */
export declare const discovered: (
  unit: Unit,
  advance: typeof Advance,
  game: DiscoverGame
) => number;
/** `unit` finds out what it can of `advance`, and is used up by it: nothing, if that's no longer what it would. */
export declare const discover: (
  unit: Unit,
  advance: typeof Advance,
  game: DiscoverGame & Pick<Game, 'engine'>
) => boolean;
export {};
