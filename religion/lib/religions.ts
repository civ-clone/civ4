import {
  FoundedReligion,
  foundedReligions,
} from '@civ-clone/core-religion/FoundedReligion';
import { KnownReligion, knownReligion } from '../religionTable';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { cityPressures } from '@civ-clone/core-religion/CityPressure';
import { hasCivic } from '../../civics/lib/civics';
import { playerReligions } from '../PlayerReligion';

/** `known` once it has been founded, or nothing until then. */
export const foundedAs = (
  known: KnownReligion,
  game: Pick<Game, 'extension'>
): FoundedReligion | null =>
  game.extension(foundedReligions).byReligion(known.religion);

/** The religions there are in `city`: it has each or hasn't, however many of its people follow it. */
export const religionsIn = (
  city: City,
  game: Pick<Game, 'extension'>
): KnownReligion[] =>
  game
    .extension(cityPressures)
    .forCity(city)
    .map((pressure) => knownReligion(pressure.religion().religion()))
    .filter((known): known is KnownReligion => known !== null);

/** Whether the religion the tables call `key` is in `city`. */
export const hasReligion = (
  city: City,
  key: string,
  game: Pick<Game, 'extension'>
): boolean => religionsIn(city, game).some(({ entry }) => entry.key === key);

/** Whether `city` is where `known` was founded. */
export const isHolyCity = (
  city: City,
  known: KnownReligion,
  game: Pick<Game, 'extension'>
): boolean => !city.destroyed() && foundedAs(known, game)?.holyCity() === city;

/** The religion of `player`'s state: none without a civic that has one, whatever they took up before. */
export const stateReligionOf = (
  player: Player,
  game: Pick<Game, 'extension'>
): KnownReligion | null => {
  const religion = game
    .extension(playerReligions)
    .getByPlayer(player)
    ?.religion();

  return religion &&
    hasCivic(player, ({ stateReligion }) => stateReligion, game)
    ? knownReligion(religion.religion())
    : null;
};

/** Whether `city` has the religion of its player's state, or of `player`'s. */
export const hasStateReligion = (
  city: City,
  game: Pick<Game, 'extension'>,
  player: Player = city.player()
): boolean => {
  const state = stateReligionOf(player, game);

  return state !== null && religionsIn(city, game).includes(state);
};

/** How many cities `known` is in: `player`'s, or the whole world's. */
export const citiesWith = (
  known: KnownReligion,
  game: Pick<Game, 'cities' | 'extension'>,
  player: Player | null = null
): number =>
  (player === null
    ? game.cities.filter((city) => !city.destroyed())
    : game.cities.getByPlayer(player)
  ).filter((city) => religionsIn(city, game).includes(known)).length;

/** How much `city` does to spread `known` by itself: it's where it was founded, or has its shrine. */
export const influenceOf = (
  city: City,
  known: KnownReligion,
  shrines: { religionChanges?: { [name: string]: number } }[],
  game: Pick<Game, 'extension'>
): number =>
  shrines.reduce(
    (total, { religionChanges }) =>
      total + (religionChanges?.[known.entry.key] ?? 0),
    isHolyCity(city, known, game) ? 1 : 0
  );
