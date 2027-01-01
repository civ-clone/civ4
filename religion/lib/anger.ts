import { citiesWith, religionsIn, stateReligionOf } from './religions';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { areEnemies } from '../../diplomacy/lib/enemies';
import { defines } from '../../tables/defines';

/** How many of `city`'s people, in thousandths, would sooner not fight those who share a religion with them: by how much of the world they have it in. */
export const religiousAnger = (city: City, game: Game): number => {
  const here = religionsIn(city, game),
    all = game.cities.filter((other) => !other.destroyed()).length;

  if (here.length === 0 || all === 0) {
    return 0;
  }

  const theirs = game.players
    .filter(
      (player) =>
        player !== city.player() && areEnemies(city.player(), player, game)
    )
    .reduce((total, player) => {
      const state = stateReligionOf(player, game);

      return state !== null && here.includes(state)
        ? total + citiesWith(state, game, player)
        : total;
    }, 0);

  return Math.floor(
    Math.floor((defines.RELIGION_PERCENT_ANGER * theirs) / all) / here.length
  );
};

export default religiousAnger;
