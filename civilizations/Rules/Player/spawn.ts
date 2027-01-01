import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Spawn from '@civ-clone/core-player/Rules/Spawn';
import { advanceOf } from '../../../science/advanceTable';
import { isHuman } from '@civ-clone/base-difficulty/lib/isHuman';
import { levelNumbers } from '../../../difficulty/level';
import { civilizationOf } from '../../civilizationTable';

/** What each player knows from the start: what their civilization does, and what the difficulty gives everybody, or only the computer players. */
export const getRules = (
  game: Pick<Game, 'clients' | 'difficulty' | 'playerResearch'>
): Spawn[] => [
  new Spawn(
    'civ4-civilizations:player/spawn/starting-advances',
    new Effect((player: Player): void => {
      const research = game.playerResearch.getByPlayer(player),
        { aiFreeTechs, freeTechs } = levelNumbers(game.difficulty);

      Object.keys({
        ...freeTechs,
        ...(isHuman(player, game.clients) ? {} : aiFreeTechs),
        ...civilizationOf(player)?.freeTechs,
      }).forEach((key) =>
        research.addAdvance(advanceOf(key), { starting: true })
      );
    })
  ),
];

export default getRules;
