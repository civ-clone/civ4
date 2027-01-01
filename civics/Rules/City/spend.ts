import Rush from '@civ-clone/core-treasury/Rules/Rush';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Gold } from '../../../city/Yields';
import Spend from '@civ-clone/core-treasury/Rules/Spend';
import SpendCost from '@civ-clone/core-treasury/SpendCost';
import { goldToHurry, noteProgress } from '../../lib/hurry';

/** Hurrying what a city builds with gold, under a civic that does so. */
export const getRules = (game: Game): (Rush | Spend)[] => [
  new Spend(
    'civ4-civics:city/spend/hurry',
    new Criterion(
      (cityBuild: CityBuild): boolean => goldToHurry(cityBuild, game) !== null
    ),
    new Effect(
      (cityBuild: CityBuild): SpendCost =>
        new SpendCost(Gold, goldToHurry(cityBuild, game)!)
    )
  ),

  // It's paid for, whatever the city turns to before it's done. This is asked just before it's added.
  new Rush(
    'civ4-civics:city/rush/note',
    new Effect((cityBuild: CityBuild): void =>
      noteProgress(
        cityBuild,
        game,
        cityBuild.progress().value() + cityBuild.remaining()
      )
    )
  ),
];

export default getRules;
