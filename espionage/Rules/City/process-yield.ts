import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Espionage } from '../../../city/Yields';
import { Game } from '@civ-clone/core-game';
import ProcessYield from '@civ-clone/core-city/Rules/ProcessYield';
import Yield from '@civ-clone/core-yield/Yield';
import { spyNetworks } from '../../SpyNetwork';

/** What a city makes of espionage goes with the rest of its player's, to be shared out once they all have. */
export const getRules = (game: Pick<Game, 'extension'>): ProcessYield[] => [
  new ProcessYield(
    'civ4-espionage:city/process-yield/made',
    new Criterion(
      (cityYield: Yield): boolean =>
        cityYield instanceof Espionage && cityYield.value() > 0
    ),
    new Effect((cityYield: Yield, city: City): void =>
      game
        .extension(spyNetworks)
        .forPlayer(city.player())
        .make(cityYield.value())
    )
  ),
];

export default getRules;
