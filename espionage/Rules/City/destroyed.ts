import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import Destroyed from '@civ-clone/core-city/Rules/Destroyed';
import Transferred from '@civ-clone/core-city/Rules/Transferred';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { sabotages } from '../../CitySabotage';

/** What was done to a city that's gone, or somebody else's now, is over. */
export const getRules = (
  game: Pick<Game, 'extension'>
): (Captured | Destroyed | Transferred)[] => {
  const recover = (city: City): void => {
    const registry = game.extension(sabotages),
      sabotage = registry.getByCity(city);

    if (sabotage !== null) {
      registry.unregister(sabotage);
    }
  };

  return [
    new Captured('civ4-espionage:city/captured/sabotage', new Effect(recover)),
    new Destroyed(
      'civ4-espionage:city/destroyed/sabotage',
      new Effect(recover)
    ),
    new Transferred(
      'civ4-espionage:city/transferred/sabotage',
      new Effect(recover)
    ),
  ];
};

export default getRules;
