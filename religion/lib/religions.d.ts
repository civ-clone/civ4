import { FoundedReligion } from '@civ-clone/core-religion/FoundedReligion';
import { KnownReligion } from '../religionTable';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/** `known` once it has been founded, or nothing until then. */
export declare const foundedAs: (
  known: KnownReligion,
  game: Pick<Game, 'extension'>
) => FoundedReligion | null;
/** The religions there are in `city`: it has each or hasn't, however many of its people follow it. */
export declare const religionsIn: (
  city: City,
  game: Pick<Game, 'extension'>
) => KnownReligion[];
/** Whether the religion the tables call `key` is in `city`. */
export declare const hasReligion: (
  city: City,
  key: string,
  game: Pick<Game, 'extension'>
) => boolean;
/** Whether `city` is where `known` was founded. */
export declare const isHolyCity: (
  city: City,
  known: KnownReligion,
  game: Pick<Game, 'extension'>
) => boolean;
/** The religion of `player`'s state: none without a civic that has one, whatever they took up before. */
export declare const stateReligionOf: (
  player: Player,
  game: Pick<Game, 'extension'>
) => KnownReligion | null;
/** Whether `city` has the religion of its player's state, or of `player`'s. */
export declare const hasStateReligion: (
  city: City,
  game: Pick<Game, 'extension'>,
  player?: Player
) => boolean;
/** How many cities `known` is in: `player`'s, or the whole world's. */
export declare const citiesWith: (
  known: KnownReligion,
  game: Pick<Game, 'cities' | 'extension'>,
  player?: Player | null
) => number;
/** How much `city` does to spread `known` by itself: it's where it was founded, or has its shrine. */
export declare const influenceOf: (
  city: City,
  known: KnownReligion,
  shrines: {
    religionChanges?: {
      [name: string]: number;
    };
  }[],
  game: Pick<Game, 'extension'>
) => number;
