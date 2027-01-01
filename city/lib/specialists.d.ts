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
/** How many there's work for, by its buildings: any number of Citizens. */
export declare const roomFor: (
  city: City,
  {
    entry: { key },
  }: KnownSpecialist,
  game: Pick<Game, 'cityImprovements' | 'playerResearch'>
) => number;
/** How many its buildings give it, who are nobody of its own. */
export declare const freeIn: (
  city: City,
  {
    entry: { key },
  }: KnownSpecialist,
  game: Pick<Game, 'cityImprovements' | 'playerResearch'>
) => number;
/** What each of a kind makes for `city`, with what its player's wonders add for all of them, as the tables name it. */
export declare const makes: (
  city: City,
  {
    entry: { commerces, key, yields },
  }: KnownSpecialist,
  game: BuildingsGame
) => Record<string, number>;
