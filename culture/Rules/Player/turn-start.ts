import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Low } from '@civ-clone/core-rule/Priorities';
import Player from '@civ-clone/core-player/Player';
import Priority from '@civ-clone/core-rule/Priority';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { cityTempers } from '../../CityTemper';
import { drawBorders } from '../../lib/borders';
import { mayRevolt } from '../../lib/revolt';
import { putToWork } from '../../lib/putToWork';
import { sendHome } from '../../lib/sendHome';

export const getRules = (game: Game): TurnStart[] => [
  // Before they make anything for somebody they'd sooner not belong to.
  new TurnStart(
    'civ4-culture:player/turn-start/revolts',
    new Priority(500),
    new Effect((player: Player): void =>
      [...game.cities.getByPlayer(player)]
        .filter((city) => !city.destroyed())
        .forEach((city) => mayRevolt(city, game))
    )
  ),

  // Once its cities have made what they do.
  new TurnStart(
    'civ4-culture:player/turn-start/borders',
    new Low(),
    new Effect((player: Player): void => {
      const tempers = game.extension(cityTempers),
        calmed: City[] = [];

      game.cities
        .getByPlayer(player)
        .filter((city) => !city.destroyed())
        .forEach((city): void => {
          const temper = tempers.forCity(city);

          temper.note(game.cityGrowth.getByCity(city).size());

          if (temper.unrest() > 0) {
            temper.setUnrest(temper.unrest() - 1);

            if (temper.unrest() === 0) {
              calmed.push(city);
            }
          }
        });

      drawBorders(game);
      // Its land is its own again.
      calmed.forEach((city) => putToWork(city, game));
      sendHome(game);
    })
  ),
];

export default getRules;
