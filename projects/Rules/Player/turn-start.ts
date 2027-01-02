import { ApolloProgramme } from '../../Projects';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { projectsDone } from '../../ProjectRegistry';
import { shareEverything } from '../../lib/shareAdvances';
import { shipFor } from '../../lib/ship';

/**
 * Whoever has the Internet learns what those they've met since knew already; and whoever had no city left to begin another
 *  ship in, and has one again, begins it.
 */
export const getRules = (game: Game): TurnStart[] => [
  new TurnStart(
    'civ4-projects:player/turn-start/share',
    new Effect((): void => shareEverything(game))
  ),
  new TurnStart(
    'civ4-projects:player/turn-start/begin-again',
    new Criterion(
      (player: Player): boolean =>
        game.extension(projectsDone).count(ApolloProgramme, player) > 0 &&
        game.cities.getByPlayer(player).length > 0 &&
        // Nobody needs another once one has arrived.
        !game.spaceships
          .getBy('player', player)
          .some((spaceship) => spaceship.successful() === true)
    ),
    new Effect((player: Player): void => {
      shipFor(player, game);
    })
  ),
];

export default getRules;
