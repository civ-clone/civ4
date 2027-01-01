import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { settleCitizens } from '@civ-clone/base-city-lifecycle/lib/assignWorkers';

/** Has as many of `city`'s people at work as aren't angry, now that something they care about may have changed. */
export const settle = (city: City, game: Game): void =>
  settleCitizens(
    city,
    game.playerWorlds,
    game.cityGrowth,
    game.workedTiles,
    game.specialists,
    game.availableSpecialists,
    game.rules
  );

export default settle;
