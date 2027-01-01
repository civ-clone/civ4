import {
  cityStatus,
  updateCityStatus,
} from '@civ-clone/base-city-happiness-status/lib/cityStatus';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { LEADER_CELEBRATION } from '../../lib/celebration';
import { Low } from '@civ-clone/core-rule/Priorities';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { added } from '../../../city/lib/causes';
import { defines } from '../../../tables/defines';
import { inDisorder } from '../../../city/lib/inDisorder';
import { healthOf } from '../../../health/lib/health';
import { moodOf } from '../../lib/mood';

/** Once its turn is done, a large city that's happy and healthy may celebrate until the next, the likelier the larger it is. */
export const getRules = (game: Game): TurnStart[] => [
  new TurnStart(
    'civ4-happiness:player/turn-start/celebrate',
    new Low(),
    new Effect((player: Player): void =>
      game.cities.getByPlayer(player).forEach((city) => {
        const size = game.cityGrowth.getByCity(city).size(),
          celebrates =
            size >= defines.WE_LOVE_THE_KING_POPULATION_MIN_POPULATION &&
            !inDisorder(city, [], game) &&
            added(moodOf(city, game)) >= 0 &&
            added(healthOf(city, game)) >= 0 &&
            Math.floor(game.rng() * defines.WE_LOVE_THE_KING_RAND) < size;

        updateCityStatus(
          LEADER_CELEBRATION,
          city,
          celebrates,
          cityStatus(LEADER_CELEBRATION, city, game.pendingEffects),
          game.pendingEffects,
          () => game.engine.emit('city:leader-celebration', city)
        );
      })
    )
  ),
];

export default getRules;
