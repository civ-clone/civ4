import { canAfford, priceAt } from './cost';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { espionage } from '../../tables/espionage';
import { pointsAgainst, rivalsOf } from './points';

/** What's known of somebody by as much as has been gathered against them, without a spy, and without any of it being spent. */
export type Knowledge =
  | 'CityVisibility'
  | 'InvestigateCity'
  | 'SeeDemographics'
  | 'SeeResearch';

const isOfCity = (knowledge: Knowledge): boolean =>
  espionage.find(({ key }) => key === knowledge)!.targetsCity === true;

/** What `player` has to have gathered against `on` to know that, of `city` where it's of a city: more, the more's gathered against them in turn. */
export const neededFor = (
  knowledge: Knowledge,
  player: Player,
  on: Player,
  city: City | null,
  game: Game
): number | null => {
  const entry = espionage.find(({ key }) => key === knowledge)!,
    tile = (
      isOfCity(knowledge) ? city : game.cities.getByPlayer(on)[0]
    )?.tile();

  return tile === undefined
    ? null
    : priceAt(
        entry,
        player,
        on,
        tile,
        null,
        game
      )(
        Math.floor(
          (entry.cost! * (100 + pointsAgainst(on, player, game))) / 100
        )
      );
};

/** Whether `player` knows that of `on`, or of `city` of theirs. */
export const knows = (
  knowledge: Knowledge,
  player: Player,
  on: Player,
  game: Game,
  city: City | null = null
): boolean => {
  const needed =
    pointsAgainst(player, on, game) > 0
      ? neededFor(knowledge, player, on, city, game)
      : null;

  return needed !== null && canAfford(player, on, needed, game);
};

/** Everybody else's cities that `player` can see into the streets of. */
export const citiesInSight = (player: Player, game: Game): City[] =>
  rivalsOf(player, game)
    .filter((rival) => pointsAgainst(player, rival, game) > 0)
    .flatMap((rival) =>
      game.cities
        .getByPlayer(rival)
        .filter((city) => knows('CityVisibility', player, rival, game, city))
    );
