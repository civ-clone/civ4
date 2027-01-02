import { SPECIALIST, fortuneOf } from '../../events/Fortune';
import {
  BuildingsGame,
  workingFor,
  workingIn,
} from '../../buildings/lib/buildings';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { knownImprovement } from '../../improvements/improvementTable';
import { civicTotal, civicsOf, hasCivic } from '../../civics/lib/civics';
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

/** How many there's work for, by its buildings: any number of Citizens, and of whoever a civic has room for. */
export const roomFor = (
  city: City,
  { entry: { key } }: KnownSpecialist,
  game: Pick<Game, 'cityImprovements' | 'extension' | 'playerResearch'>
): number =>
  key === 'Citizen' ||
  hasCivic(
    city.player(),
    ({ specialistValids }) => specialistValids?.[key] !== undefined,
    game
  )
    ? Infinity
    : workingIn(city, game).reduce(
        (total, { entry }) => total + (entry.specialistCounts?.[key] ?? 0),
        0
      );

/** How many its buildings give it, or something that befell it, who are nobody of its own. */
export const freeIn = (
  city: City,
  { entry: { key } }: KnownSpecialist,
  game: Pick<Game, 'cityImprovements' | 'extension' | 'playerResearch'>
): number =>
  workingIn(city, game).reduce(
    (total, { entry }) => total + (entry.freeSpecialistCounts?.[key] ?? 0),
    fortuneOf(city, `${SPECIALIST}${key}`, game)
  );

/**
 * How many specialists of whichever kinds its player likes `city` has besides its own people: by civics, by a wonder
 *  that stands on the same landmass, and by what's about it, as a National Park has one for each Forest Preserve
 *  nobody from another city is at.
 */
export const freeSpecialistsOf = (
  city: City,
  game: Pick<
    Game,
    | 'cities'
    | 'cityImprovements'
    | 'extension'
    | 'landMasses'
    | 'playerResearch'
    | 'tileImprovements'
    | 'workedTiles'
  >
): number => {
  const player = city.player(),
    land = game.landMasses.getByTile(city.tile()),
    about = workingIn(city, game).flatMap(({ entry }) =>
      Object.entries(entry.improvementFreeSpecialists ?? {})
    );

  return (
    civicTotal(player, ({ freeSpecialist }) => freeSpecialist, game) +
    game.cities
      .getByPlayer(player)
      .filter((home) => game.landMasses.getByTile(home.tile()) === land)
      .flatMap((home) => workingIn(home, game))
      .reduce(
        (total, { entry }) => total + (entry.areaFreeSpecialist ?? 0),
        0
      ) +
    (about.length === 0
      ? 0
      : city
          .tiles()
          .entries()
          .filter(
            (tile) =>
              holderOf(tile) === player &&
              [undefined, city].includes(
                game.workedTiles.getByTile(tile)?.city()
              )
          )
          .flatMap((tile) => game.tileImprovements.getByTile(tile))
          .reduce(
            (total, improvement) =>
              total +
              about
                .filter(
                  ([key]) => knownImprovement(improvement)?.entry.key === key
                )
                .reduce((sum, [, count]) => sum + count, 0),
            0
          ))
  );
};

/** What each of `city`'s own people makes besides, whatever kind of specialist they are: by its player's wonders and civics. */
export const makesBesides = (
  city: City,
  game: BuildingsGame & Pick<Game, 'extension'>
): Record<string, number> => {
  const made: Record<string, number> = {};

  [
    ...workingFor(city.player(), game).map(({ entry }) => entry),
    ...civicsOf(city.player(), game),
  ].forEach(({ specialistExtraCommerces }) =>
    Object.entries(specialistExtraCommerces ?? {}).forEach(([kind, amount]) => {
      made[kind] = (made[kind] ?? 0) + amount;
    })
  );

  return made;
};

/** What each of a kind makes for `city`, with what its player's wonders add for that kind, as the tables name it. */
export const makes = (
  city: City,
  { entry: { commerces, key, yields } }: Pick<KnownSpecialist, 'entry'>,
  game: BuildingsGame
): Record<string, number> => {
  const made: Record<string, number> = { ...yields, ...commerces },
    add = (more: object | undefined): void =>
      Object.entries(more ?? {}).forEach(([kind, amount]) => {
        made[kind] = (made[kind] ?? 0) + amount;
      });

  workingFor(city.player(), game).forEach(({ entry }) => {
    entry.specialistYieldChanges
      ?.filter(({ specialistType }) => specialistType === key)
      .forEach(({ yieldChanges }) => add(yieldChanges));
  });

  return made;
};
