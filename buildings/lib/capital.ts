import { joinedTo } from '@civ-clone/core-great-person/greatPeople';
import { Food, Production, Trade } from '../../world/Yields';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { Palace } from '../Buildings';
import Player from '@civ-clone/core-player/Player';
import { capitalOf } from '@civ-clone/base-city-improvement-rules/lib/capitalChanged';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { levelOf } from '../../culture/lib/cityCulture';
import { religionsIn } from '../../religion/lib/religions';
import { reduceYields } from '@civ-clone/core-yield/lib/reduceYields';

type CapitalGame = Pick<
  Game,
  'cities' | 'cityGrowth' | 'cityImprovements' | 'extension' | 'rules'
>;

/** What `city` has to commend it as a capital: its people first, then what it makes, its culture and religions, and the great people who have settled there. */
const worthOf = (city: City, game: CapitalGame): number => {
  const [food, production, commerce] = reduceYields(
    city.yields(),
    Food,
    Production,
    Trade
  );

  return (
    (game.cityGrowth
      .entries()
      .find((growth) => growth.city() === city)
      ?.size() ?? 1) *
      4 +
    food +
    production * 3 +
    commerce * 2 +
    levelOf(city, game) +
    religionsIn(city, game).length +
    Object.values(joinedTo(city, game)).reduce(
      (total, count) => total + count * 2,
      0
    )
  );
};

/** The Palace of a player who has lost theirs with its city goes up at once in the best they have left. */
export const moveCapital = (player: Player, game: CapitalGame): void => {
  if (
    isBarbarian(player) ||
    capitalOf(player, Palace, game.cityImprovements) !== null
  ) {
    return;
  }

  const [best] = game.cities
    .getByPlayer(player)
    .filter((city) => !city.destroyed())
    .map((city) => ({ city, worth: worthOf(city, game) }))
    .sort((a, b) => b.worth - a.worth);

  if (best !== undefined) {
    new Palace(best.city, game.rules);
  }
};

export default moveCapital;
