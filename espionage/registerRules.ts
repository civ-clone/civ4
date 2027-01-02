import { Game, defaultGame } from '@civ-clone/core-game';
import CitySabotage from './CitySabotage';
import Dossier from './Dossier';
import SpyNetwork from './SpyNetwork';
import action from './Rules/Unit/action';
import playerAction from './Rules/Player/action';
import cityDestroyed from './Rules/City/destroyed';
import processYield from './Rules/City/process-yield';
import turnStart from './Rules/Player/turn-start';

export const register = (game: Game): void => {
  // So that a saved game knows them.
  game.classes.register(CitySabotage, Dossier, SpyNetwork);
  game.rules.register(
    ...action(game),
    ...cityDestroyed(game),
    ...playerAction(game),
    ...processYield(game),
    ...turnStart(game)
  );
};

register(defaultGame);

export default register;
