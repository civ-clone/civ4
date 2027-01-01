import '@civ-clone/core-turn-based-game/registerEvents';
import { Game, defaultGame } from '@civ-clone/core-game';
import { isBarbarian } from '@civ-clone/base-civilization-barbarian/isBarbarian';
import playerTurnEvents from '@civ-clone/base-player/lib/playerEvents';
import { startTurn } from '@civ-clone/base-player/lib/turns';

export const registerEvents = (game: Game): void => {
  playerTurnEvents(game).forEach(([event, handler]) =>
    game.engine.on(event, handler)
  );

  // Everybody in turn, and then the barbarians.
  game.engine.on('turn:start', (): void => {
    const players = game.players.entries();

    startTurn(
      [
        ...players.filter((player) => !isBarbarian(player)),
        ...players.filter(isBarbarian),
      ],
      game.currentPlayers,
      game.engine
    );
  });
};

registerEvents(defaultGame);

export default registerEvents;
