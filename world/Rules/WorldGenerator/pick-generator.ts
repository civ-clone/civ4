import RandomWorldGenerator, {
  settingsOf,
} from '@civ-clone/base-random-world/RandomWorldGenerator';
import WorldChoices, {
  WorldChoice,
} from '@civ-clone/core-world-generator/Rules/WorldChoices';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import PickGenerator from '@civ-clone/core-world-generator/Rules/PickGenerator';
import randomWorld from '../../RandomWorld';
import { worldChoices } from '@civ-clone/base-random-world/worldChoices';

/**
 * The game's random world, whatever generators are registered (an add-on or a scenario with one of its own has a `High` rule,
 *  and a `WorldChoices` one with it), and what a new game may choose about it: how much land and how it
 *  lies, climate, temperature and age. Any not chosen is rolled for.
 */
export const getRules = ({
  engine,
  rng,
  rules,
}: Pick<Game, 'engine' | 'rng' | 'rules'>): (
  | PickGenerator
  | WorldChoices
)[] => {
  // `startWorld` makes the generator from its class, a size and options of its own, so this one brings the game's.
  class GameRandomWorldGenerator extends RandomWorldGenerator {
    constructor(
      height: number,
      width: number,
      options: { [key: string]: any } = {}
    ) {
      super(
        height,
        width,
        { ...settingsOf(engine), ...options },
        randomWorld,
        rules,
        rng
      );
    }
  }

  return [
    new PickGenerator(
      'civ4-world:world-generator/pick-generator',
      new Effect(() => GameRandomWorldGenerator)
    ),
    new WorldChoices(
      'civ4-world:world-generator/world-choices',
      new Effect((): WorldChoice[] => worldChoices())
    ),
  ];
};

export default getRules;
