import {
  BuildingsGame,
  workingFor,
  workingIn,
} from '../../buildings/lib/buildings';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { KnownSpecialist } from '../specialistTable';

/** How many of a kind of specialist `city` has of its own citizens. */
export const citizensAs = (
  city: City,
  { specialist }: KnownSpecialist,
  { specialists }: Pick<Game, 'specialists'>
): number =>
  specialists.getByCity(city).filter((each) => each.constructor === specialist)
    .length;

/** How many there's work for, by its buildings: any number of Citizens. */
export const roomFor = (
  city: City,
  { entry: { key } }: KnownSpecialist,
  game: Pick<Game, 'cityImprovements' | 'playerResearch'>
): number =>
  key === 'Citizen'
    ? Infinity
    : workingIn(city, game).reduce(
        (total, { entry }) => total + (entry.specialistCounts?.[key] ?? 0),
        0
      );

/** How many its buildings give it, who are nobody of its own. */
export const freeIn = (
  city: City,
  { entry: { key } }: KnownSpecialist,
  game: Pick<Game, 'cityImprovements' | 'playerResearch'>
): number =>
  workingIn(city, game).reduce(
    (total, { entry }) => total + (entry.freeSpecialistCounts?.[key] ?? 0),
    0
  );

/** What each of a kind makes for `city`, with what its player's wonders add for all of them, as the tables name it. */
export const makes = (
  city: City,
  { entry: { commerces, key, yields } }: KnownSpecialist,
  game: BuildingsGame
): Record<string, number> => {
  const made: Record<string, number> = { ...yields, ...commerces },
    add = (more: object | undefined): void =>
      Object.entries(more ?? {}).forEach(([kind, amount]) => {
        made[kind] = (made[kind] ?? 0) + amount;
      });

  workingFor(city.player(), game).forEach(({ entry }) => {
    add(entry.specialistExtraCommerces);
    entry.specialistYieldChanges
      ?.filter(({ specialistType }) => specialistType === key)
      .forEach(({ yieldChanges }) => add(yieldChanges));
  });

  return made;
};
