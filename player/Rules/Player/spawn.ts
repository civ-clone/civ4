import { startingAdvances, startingUnits } from '../../lib/starting';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { High } from '@civ-clone/core-rule/Priorities';
import Player from '@civ-clone/core-player/Player';
import Spawn from '@civ-clone/core-player/Rules/Spawn';
import Tile from '@civ-clone/core-world/Tile';
import spawnUnits from '@civ-clone/base-player/lib/spawnUnits';

/** What somebody has to begin with. What they know comes first, as it says who they have with them. */
export const getRules = (
  game: Pick<Game, 'clients' | 'difficulty' | 'playerResearch' | 'rules'>
): Spawn[] => [
  new Spawn(
    'civ4-player:player/spawn/starting-advances',
    new High(),
    new Effect((player: Player): void => {
      const research = game.playerResearch.getByPlayer(player);

      startingAdvances(player, game).forEach((advance) =>
        research.addAdvance(advance, { starting: true })
      );
    })
  ),
  new Spawn(
    'civ4-player:player/spawn/starting-units',
    new Effect((player: Player, tile: Tile): void => {
      spawnUnits(player, tile, startingUnits(player, game), game.rules);
    })
  ),
];

export default getRules;
