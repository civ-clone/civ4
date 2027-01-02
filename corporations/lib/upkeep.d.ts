import City from '@civ-clone/core-city/City';
import { CorporationEntry } from '../../tables/corporations';
import { Game } from '@civ-clone/core-game';
/** What a branch of `corporation` in `city` would cost its player a turn, in hundredths of a gold. */
export declare const branchCost: (
  city: City,
  corporation: CorporationEntry,
  game: Game
) => number;
/** What all the branches in `city` that do anything cost its player a turn, in hundredths of a gold. */
export declare const branchesCost: (city: City, game: Game) => number;
export default branchesCost;
