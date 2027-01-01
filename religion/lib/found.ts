import { KnownReligion, religionTable } from '../religionTable';
import { citiesWith, foundedAs, religionsIn } from './religions';
import City from '@civ-clone/core-city/City';
import {
  FoundedReligion,
  foundedReligions,
} from '@civ-clone/core-religion/FoundedReligion';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { buildingsIn } from '../../buildings/lib/buildings';
import { defines } from '../../tables/defines';
import { giveReligion } from './spread';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { spawnUnits } from '@civ-clone/base-player/lib/spawnUnits';
import { unitFor } from '../../unit/lib/training';

/** Where `player` would found one: somewhere large, that has no other yet, and seldom the capital. */
const holyCityFor = (player: Player, game: Game): City | null =>
  game.cities
    .getByPlayer(player)
    .filter((city) => !city.destroyed())
    .reduce<{ city: City | null; worth: number }>(
      (best, city) => {
        const worth = Math.max(
          1,
          Math.floor(
            Math.floor(
              (10 +
                game.cityGrowth.getByCity(city).size() +
                Math.floor(game.rng() * defines.FOUND_RELIGION_CITY_RAND)) /
                (religionsIn(city, game).length + 1)
            ) /
              (buildingsIn(city, game).some(({ entry }) => entry.capital)
                ? 8
                : 1)
          )
        );

        return worth > best.worth ? { city, worth } : best;
      },
      { city: null, worth: 0 }
    ).city;

/**
 * `player` founds `known`, and with `award` has the Missionaries that come with the later ones. Nothing comes of it while
 *  they've no city to found it in, or if it has been founded already.
 */
export const foundReligion = (
  player: Player,
  known: KnownReligion,
  game: Game,
  award: boolean = true
): FoundedReligion | null => {
  const city =
    foundedAs(known, game) === null ? holyCityFor(player, game) : null;

  if (city === null) {
    return null;
  }

  const registry = game.extension(foundedReligions),
    founded = new FoundedReligion(
      known.religion,
      player,
      city,
      game.turn.value(),
      registry
    );

  registry.register(founded);
  game.engine.emit('religion:founded', founded);
  giveReligion(city, known, game);

  const missionary = award
    ? unitFor(player, known.entry.freeUnitClass)?.unit
    : undefined;

  if (missionary !== undefined) {
    spawnUnits(
      player,
      city.tile(),
      Array.from({ length: known.entry.freeUnits ?? 0 }, () => missionary),
      game.rules
    );
  }

  return founded;
};

/**
 * Once the game is under way, what nobody has founded though somebody has long known how is founded by whoever of them has
 *  the fewest religions about.
 */
export const foundForgotten = (game: Game): void => {
  if (game.turn.value() <= 5) {
    return;
  }

  religionTable
    .filter((known) => foundedAs(known, game) === null)
    .forEach((known) => {
      const [best] = game.players
        .filter(
          (player) =>
            !isBarbarian(player) &&
            game.playerResearch.getByPlayer(player).completed(known.advance) &&
            game.cities.getByPlayer(player).some((city) => !city.destroyed())
        )
        .map((player) => ({
          player,
          worth:
            religionTable.reduce(
              (total, each) => total + citiesWith(each, game, player) * 20,
              0
            ) + Math.floor(game.rng() * 10),
        }))
        .sort((a, b) => a.worth - b.worth);

      if (best !== undefined) {
        foundReligion(best.player, known, game, false);
      }
    });
};
