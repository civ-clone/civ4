import { CivicEntry } from '../../tables/civics';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/** The kinds of civic, in the tables' order, which is also what each one's upkeep goes by. */
export declare const civicOptions: string[];
export declare const civicCalled: (key: string) => CivicEntry | null;
/** How `player` governs: a civic of each kind, in the kinds' order. */
export declare const civicsOf: (
  player: Player,
  game: Pick<Game, 'extension'>
) => CivicEntry[];
/** What each of `player`'s civics adds of something, by its name. */
export declare const fromCivics: (
  player: Player,
  amount: (civic: CivicEntry) => number | undefined,
  game: Pick<Game, 'extension'>
) => [source: string, amount: number][];
/** All of that together. */
export declare const civicTotal: (
  player: Player,
  amount: (civic: CivicEntry) => number | undefined,
  game: Pick<Game, 'extension'>
) => number;
/** Whether any of `player`'s civics is as `says`. */
export declare const hasCivic: (
  player: Player,
  says: (civic: CivicEntry) => boolean | undefined,
  game: Pick<Game, 'extension'>
) => boolean;
/** For how many turns yet there's Anarchy among `player`'s people. */
export declare const anarchyFor: (
  player: Player,
  game: Pick<Game, 'extension'>
) => number;
/**
 * Whether `player` knows how to govern by `civic`, or has a wonder that shows them. Where the United Nations has everybody
 *  govern by one, it's that and no other of its kind, whether or not they know how.
 */
export declare const mayChoose: (
  player: Player,
  { civicOptionType, key, techPrereq }: CivicEntry,
  game: Pick<
    Game,
    'cities' | 'cityImprovements' | 'extension' | 'playerResearch'
  >
) => boolean;
/** What `player` governs by, with the first they may have of its kind in place of any they no longer may: they've lost the wonder that showed them how. */
export declare const stillChosen: (
  player: Player,
  game: Pick<
    Game,
    'cities' | 'cityImprovements' | 'extension' | 'playerResearch'
  >
) => CivicEntry[];
