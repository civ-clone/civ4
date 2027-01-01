import { Game, defaultGame } from '@civ-clone/core-game';
import PlayerCivics from './PlayerCivics';
import action from './Rules/Player/action';
import anarchy from './Rules/City/anarchy';
import isHuman from '@civ-clone/base-difficulty/lib/isHuman';
import spend from './Rules/City/spend';
import strainRules from '@civ-clone/base-city-strain/strainRules';
import turnStart from './Rules/Player/turn-start';

export const register = (game: Game): void => {
  // So that a saved game knows it.
  game.classes.register(PlayerCivics);

  game.rules.register(
    ...action(game),
    ...anarchy(game),
    ...spend(game),
    // A person who's given a city has it as it is. To a computer player it starts afresh.
    ...strainRules('civ4-civics', game, {
      outlastsGift: (city, player) => isHuman(player, game.clients),
    }),
    ...turnStart(game)
  );
};

register(defaultGame);

export default register;
