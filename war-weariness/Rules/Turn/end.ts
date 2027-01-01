import Effect from '@civ-clone/core-rule/Effect';
import End from '@civ-clone/core-turn-based-game/Rules/End';
import { Game } from '@civ-clone/core-game';
import { areEnemies } from '../../../diplomacy/lib/enemies';
import { defines } from '../../../tables/defines';
import { warWeariness } from '../../WarWeariness';

/** It wears off a little each turn, and a little faster in peace. */
export const getRules = (game: Game): End[] => [
  new End(
    'civ4-war-weariness:turn/end',
    new Effect((): void => {
      const all = game.extension(warWeariness);

      all.entries().forEach((war): void => {
        const left = Math.max(0, war.points() + 100 * defines.WW_DECAY_RATE);

        war.set(
          areEnemies(war.player(), war.rival(), game)
            ? left
            : Math.floor((left * defines.WW_DECAY_PEACE_PERCENT) / 100)
        );

        if (war.points() === 0) {
          all.unregister(war);
        }
      });
    })
  ),
];

export default getRules;
