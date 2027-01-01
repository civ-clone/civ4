import City from '@civ-clone/core-city/City';
import CivilDisorder from '@civ-clone/core-city-happiness/Rules/CivilDisorder';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { anarchyFor } from '../../lib/civics';

/** No city does anything while its player's people are between one way of being governed and the next. */
export const getRules = (game: Pick<Game, 'extension'>): CivilDisorder[] => [
  new CivilDisorder(
    'civ4-civics:city/civil-disorder/anarchy',
    new Criterion((city: City): boolean => anarchyFor(city.player(), game) > 0),
    new Effect((): boolean => true)
  ),
];

export default getRules;
