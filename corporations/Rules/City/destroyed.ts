import City from '@civ-clone/core-city/City';
import Destroyed from '@civ-clone/core-city/Rules/Destroyed';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { foundedCorporations } from '../../FoundedCorporation';

/** A city that's gone has no branches. A corporation that was run from it goes on, run from nowhere. */
export const getRules = (game: Pick<Game, 'extension'>): Destroyed[] => [
  new Destroyed(
    'civ4-corporations:city/destroyed/branches',
    new Effect((city: City): void =>
      game
        .extension(foundedCorporations)
        .entries()
        .forEach((founded): void => founded.forget(city))
    )
  ),
];

export default getRules;
