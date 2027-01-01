import Advance from '@civ-clone/core-science/Advance';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
type DiscoverGame = Pick<
  Game,
  'cities' | 'cityGrowth' | 'extension' | 'playerResearch' | 'rules'
>;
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
/** `unit` finds out what it can, and is used up by it. */
export declare const discover: (
  unit: Unit,
  game: DiscoverGame & Pick<Game, 'engine'>
) => boolean;
export {};
