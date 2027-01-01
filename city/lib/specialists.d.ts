import { BuildingsGame } from '../../buildings/lib/buildings';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { KnownSpecialist } from '../specialistTable';
/** How many of a kind of specialist `city` has of its own citizens. */
export declare const citizensAs: (
  city: City,
  { specialist }: KnownSpecialist,
  { specialists }: Pick<Game, 'specialists'>
) => number;
/** How many there's work for, by its buildings: any number of Citizens, and of whoever a civic has room for. */
export declare const roomFor: (
  city: City,
  {
    entry: { key },
  }: KnownSpecialist,
  game: Pick<Game, 'cityImprovements' | 'extension' | 'playerResearch'>
) => number;
/** How many its buildings give it, who are nobody of its own. */
export declare const freeIn: (
  city: City,
  {
    entry: { key },
  }: KnownSpecialist,
  game: Pick<Game, 'cityImprovements' | 'playerResearch'>
) => number;
/** What each of `city`'s own people makes besides, whatever kind of specialist they are: by its player's wonders and civics. */
export declare const makesBesides: (
  city: City,
  game: BuildingsGame & Pick<Game, 'extension'>
) => Record<string, number>;
/** What each of a kind makes for `city`, with what its player's wonders add for that kind, as the tables name it. */
export declare const makes: (
  city: City,
  {
    entry: { commerces, key, yields },
  }: Pick<KnownSpecialist, 'entry'>,
  game: BuildingsGame
) => Record<string, number>;
