import { Game, defaultGame } from '@civ-clone/core-game';
import {
  capitalizationCost,
  capitalizationHold,
  capitalizationQueue,
} from '@civ-clone/base-city-improvement-capitalization/lib/capitalizationRules';
import { getRules as build } from './Rules/City/build';
import { processTable } from './processTable';
import { getRules as yieldModifier } from './Rules/City/yield-modifier';

export const register = (game: Game): void => {
  const options = { idPrefix: 'civ4-processes' };

  game.availableCityBuildItems.register(
    ...processTable.map(({ process }) => process)
  );
  game.rules.register(
    ...build(game),
    ...capitalizationCost(options),
    ...capitalizationHold(options),
    ...capitalizationQueue(options),
    ...yieldModifier(game)
  );
};

register(defaultGame);

export default register;
