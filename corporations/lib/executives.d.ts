import City from '@civ-clone/core-city/City';
import { CorporationEntry } from '../../tables/corporations';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
/** What it costs `player` to open a branch of `corporation` in `city`: more abroad, and to take the place of a rival. */
export declare const openingCost: (
  player: Player,
  city: City,
  corporation: CorporationEntry,
  game: Game
) => number;
/** How likely `unit` is to have `corporation` take hold in `city`, in a hundred: less abroad, and the more others are there. */
export declare const openingChance: (
  unit: Unit,
  city: City,
  corporation: CorporationEntry,
  game: Pick<Game, 'extension'>
) => number;
/** The corporation `unit` works for, or nothing for anybody who's no Executive. */
export declare const employerOf: (unit: Unit) => CorporationEntry | null;
/** Whether `unit` could open a branch of theirs in `city`, if its player has the gold for it. */
export declare const mayOpen: (unit: Unit, city: City, game: Game) => boolean;
/** `unit` sets about opening a branch in the city they're in. It's paid for and they're spent, whatever comes of it. */
export declare const openBranch: (unit: Unit, game: Game) => boolean;
export default openBranch;
