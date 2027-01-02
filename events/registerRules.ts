import { Game, defaultGame } from '@civ-clone/core-game';
import Chronicle from './Chronicle';
import Fortune from './Fortune';
import Happening from './Happening';
import lost from './Rules/City/lost';
import tileYield from './Rules/Tile/yield';
import turnStart from './Rules/Player/turn-start';

/** What befalls people, now and then, and what they do about it. */
export const register = (game: Game): void => {
  // So that a saved game knows each.
  game.classes.register(Chronicle, Fortune, Happening);
  game.rules.register(...lost(game), ...tileYield(game), ...turnStart(game));
};

register(defaultGame);

export default register;
