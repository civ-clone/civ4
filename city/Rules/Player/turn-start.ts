import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Priority from '@civ-clone/core-rule/Priority';
import TileReassigned from '@civ-clone/core-city/Rules/TileReassigned';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { isHuman } from '@civ-clone/base-difficulty/lib/isHuman';

export const getRules = (game: Game): TurnStart[] => [
  new TurnStart(
    'civ4-city:player/turn-start/leave-lost-tiles',
    new Priority(0), // X High, before anything is made of them
    new Effect((player: Player): void =>
      game.cities.getByPlayer(player).forEach((city) =>
        game.workedTiles
          .getByCity(city)
          .filter(
            (worked) =>
              worked.tile() !== city.tile() &&
              ![null, player].includes(holderOf(worked.tile()))
          )
          .forEach((worked): void => {
            game.workedTiles.unregister(worked);
            game.rules.process(TileReassigned, city, worked.tile());
          })
      )
    )
  ),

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
