import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Priority from '@civ-clone/core-rule/Priority';
import Player from '@civ-clone/core-player/Player';
import { areEnemies } from '../../../diplomacy/lib/enemies';
import { defines } from '../../../tables/defines';
import { isRevolt } from '@civ-clone/base-territory/Revolt';
import { tire } from '../../lib/tire';

/** Taking a city tires those who took it. */
export const getRules = (game: Game): Captured[] => [
  new Captured(
    'civ4-war-weariness:city/captured',
    // While the land is still as it was fought over: it's handed over at 500.
    new Priority(400),
    new Criterion(
      (city: City, captor: Player, loser: Player, cause: unknown): boolean =>
        !isRevolt(cause) && areEnemies(captor, loser, game)
    ),
    new Effect((city: City, captor: Player, loser: Player): void =>
      tire(captor, loser, city.tile(), defines.WW_CAPTURED_CITY, game)
    )
  ),
];

export default getRules;
