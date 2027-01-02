import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { Revolt } from '@civ-clone/base-territory/Revolt';
import Unit from '@civ-clone/core-unit/Unit';
import { admiredIn, mostPeopleIn } from './borders';
import { redraw } from './redraw';
import { areEnemies } from '../../diplomacy/lib/enemies';
import { canDefend } from '../../unit/lib/battle';
import { canGainCity } from '@civ-clone/core-city/lib/canGainCity';
import { cityTempers } from '../CityTemper';
import { cultureInCities } from '../CultureInCity';
import { cultureOnTiles } from '../CultureOnTile';
import { defines } from '../../tables/defines';
import { eraIndex } from '../../science/lib/era';
import { hasStateReligion } from '../../religion/lib/religions';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { isAlive, unrestIn } from './cityCulture';
import { knownUnit, unitEntry } from '../../unit/unitTable';
import { isUnseen, isWelcome } from '../../unit/lib/guests';
import { turnOut } from './sendHome';
import { spawnUnits } from '@civ-clone/base-player/lib/spawnUnits';

const {
  BASE_REVOLT_FREE_UNITS,
  BASE_REVOLT_OCCUPATION_TURNS,
  MAX_HIT_POINTS,
  NUM_WARNING_REVOLTS,
  REVOLT_DEFENSE_STATE_RELIGION_MODIFIER,
  REVOLT_FREE_UNITS_PERCENT,
  REVOLT_OCCUPATION_TURNS_PERCENT,
  REVOLT_OFFENSE_STATE_RELIGION_MODIFIER,
  REVOLT_TEST_PROB,
  REVOLT_TOTAL_CULTURE_MODIFIER,
} = defines;

/** The era the world is in: what its civilizations' come to on the whole. */
const worldEra = (game: Game): number => {
  const players = game.players.filter(
    (player) => !isBarbarian(player) && isAlive(player, game)
  );

  return players.length === 0
    ? 0
    : Math.floor(
        players.reduce(
          (total, player) =>
            total + eraIndex(game.playerResearch.getByPlayer(player)),
          0
        ) / players.length
      );
};

/** How strongly `city`'s people would go over to `player`. */
export const pullOf = (city: City, player: Player, game: Game): number => {
  const tiles = game.extension(cultureOnTiles),
    theirs = tiles.valueOf(city.tile(), player),
    ours = tiles.valueOf(city.tile(), city.player()),
    beside = city
      .tile()
      .getNeighbours()
      .filter((tile) => holderOf(tile) === player).length,
    strength = 1 + 2 * mostPeopleIn(city, game) + beside * (worldEra(game) + 1);

  // Theirs draws them, if it's here, and their own holds them.
  return [
    Math.trunc(
      (REVOLT_TOTAL_CULTURE_MODIFIER * (theirs - ours + 1)) / (theirs + 1)
    ),
    hasStateReligion(city, game, player)
      ? REVOLT_OFFENSE_STATE_RELIGION_MODIFIER
      : 0,
    hasStateReligion(city, game) ? REVOLT_DEFENSE_STATE_RELIGION_MODIFIER : 0,
  ].reduce(
    (total, modifier) =>
      Math.floor((total * Math.max(0, modifier + 100)) / 100),
    strength
  );
};

/** And how firmly whoever is in it holds them, twice as much at war. */
export const holdOn = (city: City, player: Player, game: Game): number =>
  (1 +
    game.units
      .getByTile(city.tile())
      .reduce(
        (total, unit) => total + (unitEntry(unit)?.cultureGarrison ?? 0),
        0
      )) *
  (areEnemies(city.player(), player, game) ? 2 : 1);

/** The best guard that `city` could train. */
const guardOf = (city: City, game: Game): typeof Unit | null =>
  game.cityBuilds
    .getByCity(city)
    .available()
    .map((buildItem) => knownUnit(buildItem.item() as never))
    .filter((known): known is NonNullable<typeof known> => known !== null)
    .filter(({ entry }) => entry.domain === 'Land' && (entry.combat ?? 0) > 0)
    .map(({ entry, unit }) => ({
      unit,
      worth: (entry.combat ?? 0) * (100 + (entry.cityDefense ?? 0)),
    }))
    .sort((a, b) => b.worth - a.worth)[0]?.unit ?? null;

/** `city` goes over to `player`, whose people take up arms to hold it. */
const goOver = (city: City, player: Player, game: Game): void => {
  const people = mostPeopleIn(city, game);

  city.capture(player, new Revolt());

  if (city.destroyed()) {
    return;
  }

  const others = game.units
      .getByTile(city.tile())
      .filter((unit) => unit.player() !== player),
    isEnemy = (unit: Unit): boolean => areEnemies(unit.player(), player, game);

  others.filter(isEnemy).forEach((unit): void => {
    // Nobody knows of a spy.
    if (!unit.destroyed() && !isUnseen(unit)) {
      unit.destroy(player);
    }
  });
  turnOut(
    others.filter((unit) => !isEnemy(unit) && !isWelcome(unit, game)),
    game
  );

  const guard = guardOf(city, game);

  if (guard !== null) {
    spawnUnits(
      player,
      city.tile(),
      Array.from(
        {
          length:
            BASE_REVOLT_FREE_UNITS +
            Math.floor((people * REVOLT_FREE_UNITS_PERCENT) / 100),
        },
        () => guard
      ),
      game.rules
    );
  }
};

/**
 * A city whose people feel more of somebody else's culture than their own may rise, unless it's well held. The first time
 *  is a warning, and it's in unrest for a while. The next, it goes over, but never to whoever has held it before. Nobody
 *  has to be warned who's with the barbarians.
 */
export const mayRevolt = (city: City, game: Game): void => {
  const owner = city.player(),
    admired = admiredIn(city, game),
    here = (): Unit[] =>
      game.units.getByTile(city.tile()).filter((unit) => !unit.destroyed());

  if (
    admired === null ||
    admired === owner ||
    unrestIn(city, game) > 0 ||
    Math.floor(game.rng() * 100) >= REVOLT_TEST_PROB
  ) {
    return;
  }

  const pull = pullOf(city, admired, game);

  if (
    Math.floor(game.rng() * pull) <= holdOn(city, admired, game) &&
    !isBarbarian(owner)
  ) {
    return;
  }

  here().forEach((unit): void => {
    if (isBarbarian(unit.player())) {
      if (!unit.destroyed()) {
        unit.destroy(admired);
      }
    } else if (canDefend(unit)) {
      unit.setDamage(
        unit.damage() + Math.floor((MAX_HIT_POINTS - unit.damage()) / 2)
      );
    }
  });

  const before = game.extension(cultureInCities).of(city, admired);

  if (
    (isBarbarian(owner) ||
      (!before?.wasTheirs() &&
        (before?.revolts() ?? 0) >= NUM_WARNING_REVOLTS)) &&
    canGainCity(city, admired, game.rules)
  ) {
    goOver(city, admired, game);

    return;
  }

  game
    .extension(cultureInCities)
    .forPlayer(city, admired)
    .setRevolts((before?.revolts() ?? 0) + 1);
  game
    .extension(cityTempers)
    .forCity(city)
    .setUnrest(
      BASE_REVOLT_OCCUPATION_TURNS +
        Math.floor((pull * REVOLT_OCCUPATION_TURNS_PERCENT) / 100)
    );
  redraw(game);
  game.engine.emit('city:unrest', city, admired);
};

export default mayRevolt;
