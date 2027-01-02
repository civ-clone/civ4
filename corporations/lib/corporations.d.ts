import City from '@civ-clone/core-city/City';
import { CorporationEntry } from '../../tables/corporations';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
type Extended = Pick<Game, 'extension'>;
/** The corporations with a branch in `city`, whether they do anything there or not. */
export declare const corporationsIn: (
  city: City,
  game: Extended
) => CorporationEntry[];
/** Whether `player` has the city `corporation` is run from. */
export declare const isRunBy: (
  player: Player,
  { key }: CorporationEntry,
  game: Extended
) => boolean;
/** Whether `player` lets `corporation` do business in their cities: some civics have none, or only the player's own. */
export declare const isLetIn: (
  player: Player,
  corporation: CorporationEntry,
  game: Extended
) => boolean;
/** How many of what `corporation` uses `city` has, counting each of a kind. */
export declare const suppliesIn: (
  city: City,
  { prereqBonuses }: CorporationEntry,
  game: Game
) => number;
/** Whether `corporation` has a branch in `city` that does something: it's let in, and has something to work with. */
export declare const isActiveIn: (
  city: City,
  corporation: CorporationEntry,
  game: Game
) => boolean;
/** In how many cities anywhere `corporation` has a branch that whoever's city it is lets it have. */
export declare const branchesOf: (
  corporation: CorporationEntry,
  game: Game
) => number;
/** What `corporation` would make in `city` a turn, for what it'd have to work with there: more of it, in a smaller world. */
export declare const madeIn: (
  city: City,
  corporation: CorporationEntry,
  game: Game
) => {
  [kind: string]: number;
};
/** Whether a corporation that `corporation` is a rival of is run from `city`, which has no room for it then. */
export declare const isRivalsSeat: (
  city: City,
  corporation: CorporationEntry,
  game: Extended
) => boolean;
/** Whether `corporation` could open a branch in `city`: not beside one it's a rival of that's run from there. */
export declare const mayOpenIn: (
  city: City,
  corporation: CorporationEntry,
  game: Game
) => boolean;
/** `corporation`, which has been founded, opens a branch in `city`, and any that it's a rival of closes theirs. */
export declare const openIn: (
  city: City,
  corporation: CorporationEntry,
  game: Game
) => void;
export default corporationsIn;
