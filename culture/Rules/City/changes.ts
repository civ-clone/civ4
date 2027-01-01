import { High, Low } from '@civ-clone/core-rule/Priorities';
import { cultureInCities } from '../../CultureInCity';
import { losing, mostCulturedIn, shareOf } from '../../lib/cityCulture';
import { redraw } from '../../lib/redraw';
import { putToWork } from '../../lib/putToWork';
import { sendHome, turnOut } from '../../lib/sendHome';
import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import Created from '@civ-clone/core-city/Rules/Created';
import Destroyed from '@civ-clone/core-city/Rules/Destroyed';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Priority from '@civ-clone/core-rule/Priority';
import Player from '@civ-clone/core-player/Player';
import Transferred from '@civ-clone/core-city/Rules/Transferred';
import { cityTempers } from '../../CityTemper';
import { cultureOnTiles } from '../../CultureOnTile';
import { cultureStores } from '@civ-clone/base-yield-culture/CultureStore';
import { defines } from '../../../tables/defines';
import { isRevolt } from '@civ-clone/base-territory/Revolt';
import { tellOfTiles } from '@civ-clone/base-territory/territory';

/** What becomes of a city's culture and borders as it's founded, taken, given away or lost. */
export const getRules = (
  game: Game
): (Captured | Created | Destroyed | Transferred)[] => {
  // Everybody keeps the culture they have there, whoever holds it. What its people have risen for is over with.
  const handOver = (city: City, player: Player, loser: Player): void => {
      const store = game.extension(cultureStores).forCity(city),
        others = game.extension(cultureInCities),
        theirs = others.forPlayer(city, loser),
        ours = others.forPlayer(city, player),
        had = ours.culture();

      theirs.setCulture(store.value());
      ours.setCulture(0);
      store.add(had - store.value());
      [theirs, ours].forEach((entry) => entry.setWasTheirs());
      others.getByCity(city).forEach((entry) => entry.setRevolts(0));

      const temper = game.extension(cityTempers).forCity(city);

      temper.setCulturedBy(player);
      temper.note(game.cityGrowth.getByCity(city).size());
    },
    // However somebody came by a city, a little of their culture is felt there from the first.
    begin = (city: City, player: Player): void => {
      const tiles = game.extension(cultureOnTiles);

      tiles.atLeast(city.tile(), player, defines.FREE_CITY_CULTURE);
      city
        .tile()
        .getNeighbours()
        .forEach((tile) =>
          tiles.atLeast(tile, player, defines.FREE_CITY_ADJACENT_CULTURE)
        );
    },
    settle = (city: City): void => {
      redraw(game, { taken: city });
      tellOfTiles(game, city);
      putToWork(city, game);
      sendHome(game);
    };

  return [
    // First, before its citizen is given a tile to work, which has to be one of its own.
    new Created(
      'civ4-culture:city/created/borders',
      new High(),
      new Effect((city: City): void => {
        game.extension(cityTempers).forCity(city);
        begin(city, city.player());
        redraw(game, { founded: city });
      })
    ),
    new Destroyed(
      'civ4-culture:city/destroyed/borders',
      new Effect((city: City): void => {
        const others = game.extension(cultureInCities),
          tempers = game.extension(cityTempers),
          temper = tempers.getByCity(city);

        others.unregister(...others.getByCity(city).slice());

        if (temper !== null) {
          tempers.unregister(temper);
        }

        redraw(game);

        // Somebody's guest can't stay beside those who razed it: nobody could get at either for the other.
        const there = game.units
            .getByTile(city.tile())
            .filter((unit) => !unit.destroyed()),
          guests = there.filter((unit) => unit.player() !== city.player());

        if (guests.length < there.length) {
          turnOut(guests, game);
        }
      })
    ),
    // Before all else that goes by whose it has been.
    new Captured(
      'civ4-culture:city/captured/hand-over',
      new Priority(500),
      new Effect((city: City, player: Player, loser: Player): void => {
        losing.set(city, loser);
        handOver(city, player, loser);
        begin(city, player);
        game.extension(cityTempers).forCity(city).setUnrest(0);
      })
    ),
    // Once it's the size it's left at. Nobody who came over by themselves is sorry for it, nor those it's most theirs to.
    new Captured(
      'civ4-culture:city/captured/unrest',
      new Low(),
      new Effect(
        (
          city: City,
          player: Player,
          loser: Player,
          cause: unknown = null
        ): void => {
          const share = shareOf(city, player, game);

          losing.delete(city);

          if (city.destroyed()) {
            return;
          }

          if (
            !isRevolt(cause) &&
            share < defines.OCCUPATION_CULTURE_PERCENT_THRESHOLD
          ) {
            game
              .extension(cityTempers)
              .forCity(city)
              .setUnrest(
                Math.floor(
                  ((defines.BASE_OCCUPATION_TURNS +
                    Math.floor(
                      (game.cityGrowth.getByCity(city).size() *
                        defines.OCCUPATION_TURNS_POPULATION_PERCENT) /
                        100
                    )) *
                    (100 - share)) /
                    100
                )
              );
          }

          settle(city);
        }
      )
    ),
    new Transferred(
      'civ4-culture:city/transferred/hand-over',
      new High(),
      new Effect((city: City, player: Player, loser: Player): void => {
        handOver(city, player, loser);

        // What was felt of them close by is given up with it.
        [city.tile(), ...city.tile().getNeighbours()].forEach((tile) =>
          game.extension(cultureOnTiles).set(tile, loser, 0)
        );
        begin(city, player);

        // Nor is anybody sorry to be back with those they're most like.
        losing.set(city, loser);

        if (mostCulturedIn(city, game) === player) {
          game.extension(cityTempers).forCity(city).setUnrest(0);
        }

        losing.delete(city);

        settle(city);
        turnOut(
          game.units
            .getByTile(city.tile())
            .filter((unit) => unit.player() === loser),
          game
        );
      })
    ),
  ];
};

export default getRules;
