import AIClient from '@civ-clone/core-ai-client/AIClient';
import BasePathFinder from '@civ-clone/simple-world-path/BasePathFinder';
import EngineStart from '@civ-clone/core-engine/Rules/Start';
import { civilizationTable } from '../../civilizations/civilizationTable';
import { createRng } from '@civ-clone/core-random/Rng';
import { register as registerGameEnd } from '../../game-end/registerRules';
import { register as registerDiplomacy } from '../../diplomacy/registerRules';
import { register as registerPlayer } from '../../player/registerRules';
import { registerEvents } from '../../player/registerEvents';
import { registerEvents as registerTurnEvents } from '@civ-clone/core-turn-based-game/registerEvents';
import Client from '@civ-clone/core-client/Client';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { register as registerBarbarians } from '../../barbarians/registerRules';
import { withRules } from './play';

/**
 * A whole game, with `players` of them, of which one's a person, that stops once it's had `turns`. Each does what `act` has
 *  them do. */
export const run = async (
  seed: number,
  players: number,
  turns: number,
  act: (player: Player, game: Game) => void = () => {}
) => {
  const game = new Game({ rng: createRng(seed) }),
    order: string[][] = [],
    failed: string[] = [],
    { error } = console,
    took = async (player: Player): Promise<void> => {
      if (game.turn.value() > turns) {
        enough();

        // Whoever's turn it is once the game has had enough of them never ends it.
        return new Promise(() => {});
      }

      act(player, game);
      (order[game.turn.value() - 1] ??= []).push(
        player.civilization().sourceClass().name
      );
    };
  let enough = (): void => {};

  class Idle extends AIClient {
    async takeTurn(): Promise<void> {
      return took(this.player());
    }
  }

  class Person extends Client {
    async takeTurn(): Promise<void> {
      return took(this.player());
    }
  }

  game.pathFinders.register(BasePathFinder);
  withRules(game);
  registerBarbarians(game);
  registerDiplomacy(game);
  registerGameEnd(game);
  registerPlayer(game);
  registerTurnEvents(game);
  registerEvents(game);

  civilizationTable.slice(0, players + 3).forEach((known): void => {
    game.civilizations.register(known.civilization);
    game.leaders.register(...known.leaders.map(({ leader }) => leader));
  });

  // Whoever joins later is played for by the computer, as the app has it.
  game.engine.on('player:spawned', (player: Player): void => {
    if (game.players.length > players) {
      game.clients.register(new Idle(player, game.rng));
    }
  });

  Object.entries({ height: 40, width: 64 }).forEach(([name, value]) =>
    game.engine.setOption(name, value)
  );

  for (let index = 0; index < players; index++) {
    const player = new Player(game.rules);

    game.players.register(player);
    game.clients.register(new (index === 0 ? Person : Idle)(player, game.rng));
  }

  console.error = (...args: unknown[]): void => {
    failed.push(
      ...args.map((arg) => (arg instanceof Error ? arg.stack! : String(arg)))
    );
  };

  try {
    await new Promise<void>((resolve, reject): void => {
      enough = resolve;
      setTimeout(() => reject(new Error(failed[0] ?? 'It stopped.')), 15000);
      game.rules.process(EngineStart);
    });
  } finally {
    console.error = error;
  }

  return { failed, game, order };
};
