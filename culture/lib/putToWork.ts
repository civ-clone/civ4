import { Citizen } from '../../city/Specialists';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { reassignWorkers } from '@civ-clone/base-city-lifecycle/lib/assignWorkers';

/**
 * Has `city`'s people find work again on the land it has: it has just come by it, or come by it again. Those who were left
 *  with nothing to do go back to it, and specialists go on as they are.
 */
export const putToWork = (city: City, game: Game): void => {
  if (!city.destroyed()) {
    game.specialists.unregister(
      ...game.specialists
        .getByCity(city)
        .filter((specialist) => specialist instanceof Citizen)
    );
    reassignWorkers(
      city,
      game.playerWorlds,
      game.cityGrowth,
      game.workedTiles,
      game.specialists,
      game.availableSpecialists,
      game.rules
    );
  }
};

export default putToWork;
