import { civicsOf, stillChosen } from '../../lib/civics';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Priority from '@civ-clone/core-rule/Priority';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { playerCivics } from '../../PlayerCivics';
import { resettle } from '../../lib/revolution';

export const getRules = (game: Game): TurnStart[] => [
  new TurnStart(
    'civ4-civics:player/turn-start/settle',
    new Priority(0),
    new Effect((player: Player): void =>
      game.extension(playerCivics).getByPlayer(player)?.settle()
    )
  ),

  // Once its cities have done nothing for another turn.
  new TurnStart(
    'civ4-civics:player/turn-start/anarchy',
    new Priority(4000),
    new Effect((player: Player): void => {
      const own = game.extension(playerCivics).getByPlayer(player);

      if (own?.endTurnOfAnarchy()) {
        resettle(player, game);
        game.engine.emit('player:anarchy-over', player);
      }

      // Nobody has anything to lose by what they can't govern by any more. Somebody who has never changed theirs has none of
      //  their own yet, and may have to have one that everybody does.
      if ((own?.anarchy() ?? 0) === 0) {
        const now = civicsOf(player, game),
          next = stillChosen(player, game);

        if (next.some((civic, index) => civic !== now[index])) {
          const keys = next.map(({ key }) => key);

          game.extension(playerCivics).forPlayer(player, keys).fallBackOn(keys);
          resettle(player, game);
          game.engine.emit('player:civics-changed', player, keys, 0);
        }
      }
    })
  ),
];

export default getRules;
