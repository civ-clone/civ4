import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Priority from '@civ-clone/core-rule/Priority';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { settle } from '../../lib/settle';

/** Before a player's cities make anything, whoever has become angry since the last turn stops, and whoever no longer is begins. */
export const getRules = (game: Game): TurnStart[] => [
  new TurnStart(
    'civ4-happiness:player/turn-start/settle',
    // After tiles lost to others are left, and before gold and research are collected (`civ4-treasury`).
    new Priority(940),
    new Effect((player: Player): void =>
      game.cities.getByPlayer(player).forEach((city) => settle(city, game))
    )
  ),
];

export default getRules;
