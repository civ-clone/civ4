import { Happiness, Unhappiness } from '../../Yields';
import City from '@civ-clone/core-city/City';
import CityYield from '@civ-clone/core-city/Rules/Yield';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Yield from '@civ-clone/core-yield/Yield';
import { moodOf } from '../../lib/mood';

export const getRules = (game: Game): CityYield[] => [
  new CityYield(
    'civ4-happiness:city/yield',
    new Effect((city: City): Yield[] =>
      moodOf(city, game).map(([amount, source]) =>
        amount > 0
          ? new Happiness(amount, source)
          : new Unhappiness(-amount, source)
      )
    )
  ),
];

export default getRules;
