import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { cityTempers } from '../CityTemper';
import { cultureInCities } from '../CultureInCity';
import { cultureLevels } from '../../tables/cultureLevels';
import { cultureStores } from '@civ-clone/base-yield-culture/CultureStore';

/** Whether there's anything left of `player`: culture of those who are gone is nobody's. */
export const isAlive = (
  player: Player,
  { cities, units }: Pick<Game, 'cities' | 'units'>
): boolean =>
  cities.getByPlayer(player).some((city) => !city.destroyed()) ||
  units.getByPlayer(player).length > 0;

/** Who each city is being taken from, while it is: theirs still counts there, even if it's the last they had. */
export const losing = new WeakMap<City, Player>();

/** Whose culture `city`'s store has: still its last owner's while it's being taken. */
const keeperOf = (city: City, game: Pick<Game, 'extension'>): Player =>
  game.extension(cityTempers).getByCity(city)?.culturedBy() ?? city.player();

/** How much culture `player` has gathered in `city`: its owner, unless it's said. */
export const cultureOf = (
  city: City,
  game: Pick<Game, 'extension'>,
  player: Player = city.player()
): number =>
  player === keeperOf(city, game)
    ? game.extension(cultureStores).getByCity(city)?.value() ?? 0
    : game.extension(cultureInCities).of(city, player)?.culture() ?? 0;

/** Everybody with any culture in `city`, its owner first, and how much. */
const culturesIn = (
  city: City,
  game: Pick<Game, 'cities' | 'extension' | 'units'>
): [Player, number][] => {
  const keeper = keeperOf(city, game);

  return [
    keeper,
    ...game
      .extension(cultureInCities)
      .getByCity(city)
      .map((entry) => entry.player())
      .filter(
        (player) =>
          player !== keeper &&
          (player === losing.get(city) || isAlive(player, game))
      ),
  ]
    .map((player): [Player, number] => [player, cultureOf(city, game, player)])
    .filter(([, culture]) => culture > 0);
};

/** Who has gathered the most in `city`, or nobody if there's none. */
export const mostCulturedIn = (
  city: City,
  game: Pick<Game, 'cities' | 'extension' | 'units'>
): Player | null =>
  culturesIn(city, game).reduce<[Player | null, number]>(
    (best, each) => (each[1] > best[1] ? each : best),
    [null, 0]
  )[0];

/** How much of `city`'s culture is `player`'s, in percent. */
export const shareOf = (
  city: City,
  player: Player,
  game: Pick<Game, 'cities' | 'extension' | 'units'>
): number => {
  const total = culturesIn(city, game).reduce(
    (sum, [, culture]) => sum + culture,
    0
  );

  return total === 0
    ? 0
    : Math.floor((cultureOf(city, game, player) * 100) / total);
};

/** How many more turns `city` won't do as it's told. */
export const unrestIn = (city: City, game: Pick<Game, 'extension'>): number =>
  game.extension(cityTempers).getByCity(city)?.unrest() ?? 0;

// Ours are games at the usual speed.
const thresholds = cultureLevels.map(
  ({ speedThresholds }) => speedThresholds?.Normal ?? 0
);

/** What a city gathers is counted to the hundredth, which adding it up may be a hair short of. */
const counted = (culture: number): number => Math.round(culture * 100) / 100;

/** How far `culture`, to the hundredth, takes a city, by its place among `cultureLevels`. */
export const levelFor = (culture: number): number =>
  thresholds.reduce(
    (level, threshold, index) =>
      counted(culture) >= threshold ? index : level,
    0
  );

/**
 * What a city's culture has come to, by its place among `cultureLevels`, which is how far its borders reach. While it's in
 *  unrest it's nothing.
 */
export const levelOf = (city: City, game: Pick<Game, 'extension'>): number =>
  unrestIn(city, game) > 0 ? 0 : levelFor(cultureOf(city, game));

/** What `city` needs for its borders to grow again, or nothing if they never will. */
export const nextLevelAt = (
  city: City,
  game: Pick<Game, 'extension'>
): number | null =>
  thresholds.find((threshold) => threshold > counted(cultureOf(city, game))) ??
  null;
