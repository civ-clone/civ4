import { Espionage, Food } from '../../../city/Yields';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Low } from '@civ-clone/core-rule/Priorities';
import ProcessYield from '@civ-clone/core-city/Rules/ProcessYield';
import Yield from '@civ-clone/core-yield/Yield';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';
import { spyNetworks } from '../../SpyNetwork';

/**
 * What a city makes of espionage goes with the rest of its player's, to be shared out once they all have. It's taken with its
 *  food, as its culture is: only a city's food, production and trade are ever brought in by themselves.
 */
export const getRules = (game: Pick<Game, 'extension'>): ProcessYield[] => [
  new ProcessYield(
    'civ4-espionage:city/process-yield/made',
    new Low(),
    new Criterion((cityYield: Yield): boolean => cityYield instanceof Food),
    new Effect((cityYield: Yield, city: City, yields: Yield[]): void => {
      const made = reduceYield(yields, Espionage);

      if (made > 0 && !city.destroyed()) {
        game.extension(spyNetworks).forPlayer(city.player()).make(made);
      }
    })
  ),
];

export default getRules;
