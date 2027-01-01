import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/** Whether there's anything left of `player`: culture of those who are gone is nobody's. */
export declare const isAlive: (
  player: Player,
  { cities, units }: Pick<Game, 'cities' | 'units'>
) => boolean;
/** Who each city is being taken from, while it is: theirs still counts there, even if it's the last they had. */
export declare const losing: WeakMap<City, Player>;
/** How much culture `player` has gathered in `city`: its owner, unless it's said. */
export declare const cultureOf: (
  city: City,
  game: Pick<Game, 'extension'>,
  player?: Player
) => number;
/** Who has gathered the most in `city`, or nobody if there's none. */
export declare const mostCulturedIn: (
  city: City,
  game: Pick<Game, 'cities' | 'extension' | 'units'>
) => Player | null;
/** How much of `city`'s culture is `player`'s, in percent. */
export declare const shareOf: (
  city: City,
  player: Player,
  game: Pick<Game, 'cities' | 'extension' | 'units'>
) => number;
/** How many more turns `city` won't do as it's told. */
export declare const unrestIn: (
  city: City,
  game: Pick<Game, 'extension'>
) => number;
/** How far `culture`, to the hundredth, takes a city, by its place among `cultureLevels`. */
export declare const levelFor: (culture: number) => number;
/**
 * What a city's culture has come to, by its place among `cultureLevels`, which is how far its borders reach. While it's in
 *  unrest it's nothing.
 */
export declare const levelOf: (
  city: City,
  game: Pick<Game, 'extension'>
) => number;
/** What `city` needs for its borders to grow again, or nothing if they never will. */
export declare const nextLevelAt: (
  city: City,
  game: Pick<Game, 'extension'>
) => number | null;
