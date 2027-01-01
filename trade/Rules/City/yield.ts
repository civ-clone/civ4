import City from '@civ-clone/core-city/City';
import CityYield from '@civ-clone/core-city/Rules/Yield';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Trade } from '../../../city/Yields';
import Yield from '@civ-clone/core-yield/Yield';
import { routesOf } from '../../lib/routes';

/** What a city's commerce from its trade with others is called among its yields. */
export const TRADE_ROUTE = 'trade-route';

export const getRules = (game: Game): CityYield[] => [
  new CityYield(
    'civ4-trade:city/yield/routes',
    new Effect((city: City): Yield[] =>
      routesOf(city, game).map(
        ({ city: other, commerce }) =>
          new Trade(commerce, `${TRADE_ROUTE}: ${other.id()}`)
      )
    )
  ),
];

export default getRules;
