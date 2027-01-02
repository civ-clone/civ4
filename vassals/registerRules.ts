import { Game, defaultGame } from '@civ-clone/core-game';
import Vassalage from './Vassalage';
import turnStart from './Rules/Player/turn-start';
import war from './Rules/Player/war';

/** One civilization serving another: having given in to them, or for their protection. */
export const register = (game: Game): void => {
  // So that a saved game knows it.
  game.classes.register(Vassalage);
  game.rules.register(...turnStart(game), ...war(game));
};

register(defaultGame);

export default register;
