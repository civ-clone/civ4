import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Priority from '@civ-clone/core-rule/Priority';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { isHuman } from '@civ-clone/base-difficulty/lib/isHuman';

export const getRules = (game: Game): TurnStart[] => [
  // What a computer player's cities take to grow goes by the era they're in by now.
  new TurnStart(
    'civ4-city:player/turn-start/growth-cost',
    new Priority(0),
    new Effect((player: Player): void => {
      if (!isHuman(player, game.clients)) {
        game.cities
          .getByPlayer(player)
          .forEach((city) => game.cityGrowth.getByCity(city).setCost());
      }
    })
  ),
];

export default getRules;
