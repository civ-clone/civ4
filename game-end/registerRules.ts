import { Game, defaultGame } from '@civ-clone/core-game';
import {
  bestAtTheEnd,
  contenders,
  dominates,
  rulesAll,
  winsByCulture,
} from './lib/victory';
import {
  gameEndRules,
  lastYearWarning,
  victoryRule,
} from '@civ-clone/base-game-end/lib/gameEndRules';
import { isChosenToWin } from '../councils/lib/inForce';
import { gameTurns, yearOf } from '../game-year/lib/calendar';

const AREA = 'civ4-game-end',
  /** How many years before the end everybody hears that it's coming. */
  WARNING_YEARS = 20;

export const register = (game: Game): void =>
  game.rules.register(
    ...gameEndRules(AREA, game),
    // Nor is there anybody else in the world once they all serve somebody.
    victoryRule(
      `${AREA}/vassals`,
      'conquest',
      () => contenders(game).find((player) => rulesAll(player, game)),
      game
    ),
    // Whoever's ship has arrived: it's had its chance to go astray by now.
    victoryRule(
      AREA,
      'spaceship',
      () =>
        game.spaceships
          .entries()
          .find((spaceship) => spaceship.successful() === true)
          ?.player(),
      game
    ),
    victoryRule(
      AREA,
      'domination',
      () => contenders(game).find((player) => dominates(player, game)),
      game
    ),
    victoryRule(
      AREA,
      'culture',
      () => contenders(game).find((player) => winsByCulture(player, game)),
      game
    ),
    ...(
      [
        ['Un', 'diplomacy'],
        ['Pope', 'faith'],
      ] as const
    ).map(([council, kind]) =>
      victoryRule(
        AREA,
        kind,
        () =>
          contenders(game).find((player) =>
            isChosenToWin(player, council, game)
          ),
        game
      )
    ),
    victoryRule(AREA, 'date', (turn) => bestAtTheEnd(turn.value(), game), game),
    lastYearWarning(AREA, yearOf(gameTurns + 1), WARNING_YEARS, game)
  );

register(defaultGame);

export default register;
