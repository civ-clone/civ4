import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import GreatPersonBorn from '@civ-clone/core-great-person/Rules/GreatPersonBorn';
import GreatPersonHurried from '@civ-clone/base-unit-action-great-person/Rules/GreatPersonHurried';
import GreatPersonJoined from '@civ-clone/base-unit-action-great-person/Rules/GreatPersonJoined';
import GreatPersonTraded from '@civ-clone/base-unit-action-great-person/Rules/GreatPersonTraded';
import GreatWorkCreated from '@civ-clone/base-unit-action-great-person/Rules/GreatWorkCreated';
import Unit from '@civ-clone/core-unit/Unit';
import { cityTempers } from '../../../culture/CityTemper';
import { cultureStores } from '@civ-clone/base-yield-culture/CultureStore';
import { defines } from '../../../tables/defines';
import { noteProgress } from '../../../civics/lib/hurry';
import { redraw } from '../../../culture/lib/redraw';
import { sendHome } from '../../../culture/lib/sendHome';
import { settle } from '../../../happiness/lib/settle';
import { spreadCulture } from '../../../culture/lib/borders';
import { unitEntry } from '../../../unit/unitTable';

/** What comes of what a great person did, and word of it. */
export const getRules = (
  game: Game
): (
  | GreatPersonBorn
  | GreatPersonHurried
  | GreatPersonJoined
  | GreatPersonTraded
  | GreatWorkCreated
)[] => [
  new GreatPersonBorn(
    'civ4-great-people:great-person/born',
    new Effect((unit: Unit, city: City): void => {
      game.engine.emit('great-people:born', unit, city);
    })
  ),
  new GreatPersonHurried(
    'civ4-great-people:great-person/hurried',
    new Effect((unit: Unit, city: City, shields: number): void => {
      noteProgress(game.cityBuilds.getByCity(city), game);
      game.engine.emit('great-people:hurried', unit.player(), city, shields);
    })
  ),
  new GreatPersonJoined(
    'civ4-great-people:great-person/joined',
    new Effect((unit: Unit, city: City): void => {
      settle(city, game);
      game.engine.emit('great-people:joined', unit, city);
    })
  ),
  new GreatPersonTraded(
    'civ4-great-people:great-person/traded',
    new Effect((unit: Unit, city: City, gold: number): void => {
      game.engine.emit('great-people:traded', unit.player(), city, gold);
    })
  ),

  // All at once what many turns of it would be, in the city and about it.
  new GreatWorkCreated(
    'civ4-great-people:great-work/created',
    new Effect((unit: Unit, city: City): void => {
      const turns = defines.GREAT_WORKS_CULTURE_TURNS,
        rate = (unitEntry(unit)?.greatWorkCulture ?? 0) / turns,
        store = game.extension(cultureStores).forCity(city);

      game.extension(cityTempers).forCity(city).setUnrest(0);

      for (let turn = 0; turn < turns; turn++) {
        store.add(rate);
        // The land has only what it has of every turn, and none of what the city makes.
        spreadCulture(city, 0, game);
      }

      redraw(game);
      sendHome(game);
      settle(city, game);
      game.engine.emit('great-people:great-work-created', unit.player(), city);
    })
  ),
];

export default getRules;
