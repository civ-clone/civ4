import { Health, Unhealthiness } from '../../Yields';
import City from '@civ-clone/core-city/City';
import CityYield from '@civ-clone/core-city/Rules/Yield';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Yield from '@civ-clone/core-yield/Yield';
import { healthOf } from '../../lib/health';

export const getRules = (game: Game): CityYield[] => [
  new CityYield(
    'civ4-health:city/yield',
    new Effect((city: City): Yield[] =>
      healthOf(city, game).map(([amount, source]) =>
        amount > 0
          ? new Health(amount, source)
          : new Unhealthiness(-amount, source)
      )
    )
  ),
];

export default getRules;
