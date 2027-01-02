import City from '@civ-clone/core-city/City';
import { CorporationEntry } from '../../tables/corporations';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/** What all the branches in `player`'s cities cost them a turn. */
export declare const paidForBranches: (player: Player, game: Game) => number;
/**
 * What a branch of `corporation` in `city` would be worth to its player a turn, in about as much as a gold is, less what it costs: more for
 *  whoever `runs` it. Ours.
 */
export declare const branchWorth: (
  city: City,
  corporation: CorporationEntry,
  game: Game,
  runs?: boolean
) => number;
/**
 * What `player` would be the better for a turn with a branch of `corporation` in `city`, theirs or another's: less what
 *  those it'd drive out are worth to them. So nobody changes one for another and back. Nothing, where it couldn't open.
 */
export declare const branchGain: (
  player: Player,
  city: City,
  corporation: CorporationEntry,
  game: Game,
  runs?: boolean
) => number;
/** What all the branches in `player`'s cities are worth to them, or only those of corporations run from elsewhere. */
export declare const branchesWorth: (
  player: Player,
  game: Game,
  onlyForeign?: boolean
) => number;
/** What `player` is paid a turn by the branches there are in others' cities. */
export declare const paidFromAbroad: (player: Player, game: Game) => number;
/** What the branches `player` has yet to open in their own cities, of corporations they run, would be worth to them. */
export declare const branchesToCome: (player: Player, game: Game) => number;
export default branchesWorth;
