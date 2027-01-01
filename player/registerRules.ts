import { Game, defaultGame } from '@civ-clone/core-game';
import { isOut } from './lib/isOut';
import playerRules from '@civ-clone/base-player/lib/playerRules';
import spawn from './Rules/Player/spawn';
import worldRules from '@civ-clone/base-player/lib/worldRules';

export const register = (game: Game): void =>
  game.rules.register(
    ...playerRules('civ4-player', game, {
      isOut: (player, leaving) => isOut(player, leaving, game),
    }),
    ...spawn(game),
    ...worldRules('civ4-player', game)
  );

register(defaultGame);

export default register;
